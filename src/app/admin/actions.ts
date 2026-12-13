"use server";
/**
 * Acciones del administrador. Cada una verifica primero que la sesión sea admin.
 * Los cambios de datos van con la sesión del admin (RLS: is_admin()); la clave de
 * servicio se usa SOLO para Auth (crear cuentas, cambiar contraseñas), que no tiene RLS.
 */
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface ActionResult {
  ok?: boolean;
  error?: string;
  message?: string;
  id?: string;
}

const DEMO: ActionResult = { error: "En modo demo los cambios de administración no se guardan. Pruébalo con Supabase conectado." };

async function guard(path: string): Promise<ActionResult | null> {
  const { demo } = await getAdminContext(path);
  return demo ? DEMO : null;
}

const fail = (e: unknown): ActionResult => {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  if (/duplicate key.*slug/i.test(msg)) return { error: "Ya existe un negocio con esa dirección (slug)" };
  if (/duplicate key.*zones_name/i.test(msg)) return { error: "Ya existe una zona con ese nombre" };
  return { error: msg.replace(/^DAM_[A-Z_]+:\s*/, "") };
};

const first = (e: z.ZodError) => ({ error: e.issues[0]?.message ?? "Revisa los datos" });

function refreshStore(slug?: string) {
  revalidatePath("/");
  revalidatePath("/buscar");
  if (slug) {
    revalidatePath(`/${slug}`);
    revalidatePath(`/${slug}/pedido`);
  }
}

// ---------------------------------------------------------------------------
// Negocios
// ---------------------------------------------------------------------------

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color inválido (usa #RRGGBB)");
const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null)
    .nullable()
    .optional();

const businessSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Escribe el nombre").max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "La dirección solo admite minúsculas, números y guiones (ej. pizza-la-grita)")
    .max(40),
  category: z.string().trim().min(2, "Elige la categoría").max(30),
  tagline: optText(80),
  description: optText(300),
  phone: optText(30),
  whatsapp: optText(30),
  address: optText(160),
  theme: z.object({ primary: hex, secondary: hex, accent: hex, background: hex, text: hex }),
  commission_percent: z.coerce.number().min(0, "Comisión entre 0 y 100").max(100, "Comisión entre 0 y 100"),
  monthly_fee: z.coerce.number().min(0, "La mensualidad no puede ser negativa").max(100_000_000),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
});
export type BusinessInput = z.input<typeof businessSchema>;

export async function saveBusiness(input: BusinessInput): Promise<ActionResult> {
  const blocked = await guard("/admin/negocios");
  if (blocked) return blocked;
  const p = businessSchema.safeParse(input);
  if (!p.success) return first(p.error);
  const { id, theme, ...rest } = p.data;
  const sb = await getSupabaseServerClient();
  try {
    if (id) {
      // conserva lo que el formulario no edita (efecto del hero, logos por fondo…)
      const { data: cur, error: e1 } = await sb.from("businesses").select("slug, theme").eq("id", id).single();
      if (e1) throw e1;
      const { error } = await sb
        .from("businesses")
        .update({ ...rest, theme: { ...(cur.theme as object), ...theme } })
        .eq("id", id);
      if (error) throw error;
      revalidatePath("/admin", "layout");
      refreshStore(cur.slug);
      if (cur.slug !== rest.slug) refreshStore(rest.slug);
      return { ok: true, id, message: "Negocio guardado" };
    }
    const { data, error } = await sb
      .from("businesses")
      .insert({ ...rest, theme, is_open: false })
      .select("id")
      .single();
    if (error) throw error;
    revalidatePath("/admin", "layout");
    refreshStore(rest.slug);
    return { ok: true, id: data.id, message: "Negocio creado. Ahora crea la cuenta del dueño." };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Cuentas (dueño, cocina, repartidor, admin)
// ---------------------------------------------------------------------------

const accountSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Correo inválido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(72).optional().or(z.literal("")),
    full_name: z.string().trim().min(2, "Escribe el nombre").max(80),
    phone: optText(30),
    role: z.enum(["business_owner", "business_staff", "driver", "admin"]),
    business_id: z.string().uuid().nullable().optional(),
    vehicle: optText(40),
    plate: optText(20),
  })
  .refine((a) => !["business_owner", "business_staff"].includes(a.role) || !!a.business_id, { message: "Falta el negocio de la cuenta" });
export type AccountInput = z.input<typeof accountSchema>;

async function findUserByEmail(email: string) {
  const admin = getSupabaseAdminClient();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const u = data.users.find((x) => x.email?.toLowerCase() === email);
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

/**
 * Crea la cuenta (o reutiliza una que ya exista con ese correo) y le asigna su rol.
 * Correo confirmado de una vez: la persona entra directo con su contraseña.
 */
export async function createAccount(input: AccountInput): Promise<ActionResult> {
  const blocked = await guard("/admin");
  if (blocked) return blocked;
  const p = accountSchema.safeParse(input);
  if (!p.success) return first(p.error);
  const a = p.data;
  try {
    const admin = getSupabaseAdminClient();
    let userId: string;
    let existed = false;
    const existing = await findUserByEmail(a.email);
    if (existing) {
      userId = existing.id;
      existed = true;
      if (a.password) {
        const { error } = await admin.auth.admin.updateUserById(userId, { password: a.password });
        if (error) throw error;
      }
    } else {
      if (!a.password) return { error: "Escribe una contraseña para la cuenta nueva" };
      const { data, error } = await admin.auth.admin.createUser({
        email: a.email,
        password: a.password,
        email_confirm: true,
        user_metadata: { full_name: a.full_name, phone: a.phone },
      });
      if (error) throw error;
      userId = data.user.id;
    }
    // el rol y el negocio los fija la sesión del admin (RLS + guard_profile_update)
    const sb = await getSupabaseServerClient();
    const isBusiness = a.role === "business_owner" || a.role === "business_staff";
    const { error: e2 } = await sb
      .from("profiles")
      .update({ role: a.role, business_id: isBusiness ? a.business_id : null, full_name: a.full_name, ...(a.phone ? { phone: a.phone } : {}) })
      .eq("id", userId);
    if (e2) throw e2;
    if (a.role === "driver") {
      const { error: e3 } = await sb.from("drivers").upsert({ id: userId, vehicle: a.vehicle, plate: a.plate, is_active: true });
      if (e3) throw e3;
    }
    revalidatePath("/admin", "layout");
    return {
      ok: true,
      id: userId,
      message: existed
        ? `Esa cuenta ya existía: se le asignó el nuevo rol${a.password ? " y la contraseña" : " (su contraseña no cambió)"}.`
        : "Cuenta creada. Ya puede entrar con su correo y contraseña.",
    };
  } catch (e) {
    return fail(e);
  }
}

const passwordSchema = z.object({ userId: z.string().uuid(), password: z.string().min(8, "Mínimo 8 caracteres").max(72) });

export async function setPassword(userId: string, password: string): Promise<ActionResult> {
  const blocked = await guard("/admin");
  if (blocked) return blocked;
  const p = passwordSchema.safeParse({ userId, password });
  if (!p.success) return first(p.error);
  try {
    const { error } = await getSupabaseAdminClient().auth.admin.updateUserById(userId, { password });
    if (error) throw error;
    return { ok: true, message: "Contraseña cambiada" };
  } catch (e) {
    return fail(e);
  }
}

/** Quita el acceso al panel (vuelve a cliente). No borra pedidos ni historial. */
export async function revokeAccess(userId: string): Promise<ActionResult> {
  const blocked = await guard("/admin");
  if (blocked) return blocked;
  if (!z.string().uuid().safeParse(userId).success) return { error: "Cuenta inválida" };
  try {
    const sb = await getSupabaseServerClient();
    const { data: me } = await sb.auth.getUser();
    if (me.user?.id === userId) return { error: "No puedes quitarte el acceso a ti mismo" };
    const { error } = await sb.from("profiles").update({ role: "customer", business_id: null }).eq("id", userId);
    if (error) throw error;
    await sb.from("drivers").update({ is_active: false, is_online: false }).eq("id", userId);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Acceso quitado" };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Repartidores
// ---------------------------------------------------------------------------

const driverSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().trim().min(2, "Escribe el nombre").max(80),
  phone: optText(30),
  vehicle: optText(40),
  plate: optText(20),
  is_active: z.boolean(),
});
export type DriverInput = z.input<typeof driverSchema>;

export async function saveDriver(input: DriverInput): Promise<ActionResult> {
  const blocked = await guard("/admin/repartidores");
  if (blocked) return blocked;
  const p = driverSchema.safeParse(input);
  if (!p.success) return first(p.error);
  const d = p.data;
  try {
    const sb = await getSupabaseServerClient();
    const { error: e1 } = await sb.from("profiles").update({ full_name: d.full_name, phone: d.phone }).eq("id", d.id);
    if (e1) throw e1;
    const { error: e2 } = await sb
      .from("drivers")
      .update({ vehicle: d.vehicle, plate: d.plate, is_active: d.is_active, ...(d.is_active ? {} : { is_online: false }) })
      .eq("id", d.id);
    if (e2) throw e2;
    revalidatePath("/admin", "layout");
    return { ok: true, message: d.is_active ? "Repartidor guardado" : "Repartidor suspendido: ya no recibe pedidos" };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Zonas
// ---------------------------------------------------------------------------

const zoneSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Escribe el nombre de la zona").max(60),
  delivery_fee: z.coerce.number().min(0, "La tarifa no puede ser negativa").max(10_000_000),
  eta_minutes: z.coerce.number().int().min(1, "Minutos entre 1 y 240").max(240, "Minutos entre 1 y 240"),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
});
export type ZoneInput = z.input<typeof zoneSchema>;

export async function saveZone(input: ZoneInput): Promise<ActionResult> {
  const blocked = await guard("/admin/zonas");
  if (blocked) return blocked;
  const p = zoneSchema.safeParse(input);
  if (!p.success) return first(p.error);
  const { id, ...z0 } = p.data;
  try {
    const sb = await getSupabaseServerClient();
    const { data, error } = id
      ? await sb.from("zones").update(z0).eq("id", id).select("id").single()
      : await sb.from("zones").insert(z0).select("id").single();
    if (error) throw error;
    revalidatePath("/admin", "layout");
    refreshStore();
    // el checkout de cada negocio lista las zonas
    revalidatePath("/[slug]/pedido", "page");
    return { ok: true, id: data.id, message: id ? "Zona guardada" : "Zona creada" };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Ajustes de la plataforma
// ---------------------------------------------------------------------------

const settingsSchema = z.object({
  dispatch_on: z.enum(["accepted", "ready_for_pickup"]),
  dispatch_timeout_minutes: z.coerce.number().int().min(1, "Entre 1 y 60 minutos").max(60, "Entre 1 y 60 minutos"),
  driver_fee_percent: z.coerce.number().min(0, "Entre 0 y 100").max(100, "Entre 0 y 100"),
  support_phone: optText(30),
  exchange_rates: z.object({
    usd: z.coerce.number().min(0).max(1_000_000).optional(),
    bs: z.coerce.number().min(0).max(1_000_000).optional(),
  }),
});
export type SettingsInput = z.input<typeof settingsSchema>;

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const blocked = await guard("/admin/ajustes");
  if (blocked) return blocked;
  const p = settingsSchema.safeParse(input);
  if (!p.success) return first(p.error);
  const rates = Object.fromEntries(Object.entries(p.data.exchange_rates).filter(([, v]) => v && v > 0));
  try {
    const sb = await getSupabaseServerClient();
    const { error } = await sb
      .from("app_settings")
      .update({ ...p.data, exchange_rates: rates })
      .eq("id", true);
    if (error) throw error;
    revalidatePath("/admin", "layout");
    refreshStore();
    revalidatePath("/[slug]/pedido", "page");
    return { ok: true, message: "Ajustes guardados" };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Imágenes / menú de un negocio: los datos se escriben desde el navegador con la
// sesión del admin (RLS); aquí solo se refresca la tienda.
export async function revalidateBusinessStore(slug: string): Promise<void> {
  await getAdminContext("/admin/imagenes");
  if (!/^[a-z0-9-]+$/.test(slug)) return;
  refreshStore(slug);
}
