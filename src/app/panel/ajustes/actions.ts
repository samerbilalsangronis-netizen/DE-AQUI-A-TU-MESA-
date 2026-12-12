"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPanelContext } from "@/lib/panel";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

import type { StaffState } from "@/components/settings/Settings";

const staffSchema = z.object({
  full_name: z.string().trim().min(2, "Escribe el nombre"),
  email: z.string().trim().toLowerCase().email("Escribe un correo válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

/** Crea un usuario de cocina (business_staff) para el negocio del dueño con sesión. */
export async function createStaff(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const { business, demo } = await getPanelContext("/panel/ajustes", ["business_owner"]);
  if (demo) return { error: "En modo demo no se crean usuarios. Conecta Supabase para usarlo." };
  const parsed = staffSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  let admin;
  try {
    admin = getSupabaseAdminClient();
  } catch {
    return { error: "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor" };
  }
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });
  if (error || !data.user) {
    return { error: /already|registered|exists/i.test(error?.message ?? "") ? "Ese correo ya tiene una cuenta" : "No se pudo crear el usuario" };
  }
  // el perfil nace como 'customer' (trigger); solo el servidor puede subirlo a staff
  const { error: e2 } = await admin
    .from("profiles")
    .update({ role: "business_staff", business_id: business.id, full_name: parsed.data.full_name })
    .eq("id", data.user.id);
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "No se pudo asignar el usuario al negocio" };
  }
  revalidatePath("/panel/ajustes");
  return { ok: `Listo: ${parsed.data.email} ya puede entrar a la cocina` };
}

/** Quita el acceso de un usuario de cocina (solo si es de ESTE negocio). */
export async function removeStaff(userId: string): Promise<StaffState> {
  const { business, demo } = await getPanelContext("/panel/ajustes", ["business_owner"]);
  if (demo) return { error: "Modo demo" };
  const admin = getSupabaseAdminClient();
  const { data: p } = await admin.from("profiles").select("role, business_id").eq("id", userId).maybeSingle();
  if (!p || p.role !== "business_staff" || p.business_id !== business.id) return { error: "Ese usuario no es de tu negocio" };
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { error: "No se pudo quitar el acceso" };
  revalidatePath("/panel/ajustes");
  return { ok: "Acceso quitado" };
}
