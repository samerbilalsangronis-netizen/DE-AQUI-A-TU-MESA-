import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SEED_DRIVERS } from "@/config/businesses.seed";
import type { Zone } from "@/types/domain";
import type { AdminAccount, AdminBusiness, AdminDirectory, PlatformSettings } from "./admin-types";
import { getSupabaseAdminClient } from "./supabase/admin";
export type * from "./admin-types";
import { requireRole } from "./auth";
import { getBusinesses, getZones } from "./data/catalog";
import { getSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

/** Cookie del admin de demostración (sin Supabase) */
export const DEMO_ADMIN_COOKIE = "dam-demo-admin";

export interface AdminContext {
  email: string | null;
  demo: boolean;
}

/** Solo el rol admin (RLS: is_admin() ve y cambia todo). En demo, la cuenta admin@… */
export const getAdminContext = cache(async (nextPath: string): Promise<AdminContext> => {
  if (!isSupabaseConfigured) {
    if ((await cookies()).get(DEMO_ADMIN_COOKIE)?.value !== "1") redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    return { email: "admin (demo)", demo: true };
  }
  const profile = await requireRole(["admin"], nextPath);
  return { email: profile.email, demo: false };
});

const DEFAULT_SETTINGS: PlatformSettings = {
  dispatch_on: "accepted",
  dispatch_timeout_minutes: 3,
  driver_fee_percent: 100,
  support_phone: null,
  exchange_rates: {},
};

/** Negocios (también los ocultos), repartidores, zonas y ajustes de la plataforma */
export async function loadAdminDirectory(): Promise<AdminDirectory> {
  if (!isSupabaseConfigured) {
    const [bs, zones] = await Promise.all([getBusinesses(), getZones()]);
    return {
      businesses: bs.map((b) => ({ ...b, commission_percent: 0, monthly_fee: 0 })),
      drivers: SEED_DRIVERS.map((d, i) => ({
        id: `repartidor${i + 1}`,
        name: d.fullName,
        phone: d.phone,
        email: `repartidor${i + 1}@deaquiatumesa.test`,
        vehicle: d.vehicle,
        plate: d.plate,
        is_active: true,
        is_online: false,
        last_seen_at: null,
      })),
      zones,
      settings: DEFAULT_SETTINGS,
    };
  }
  const sb = await getSupabaseServerClient();
  const [b, d, z, s] = await Promise.all([
    sb
      .from("businesses")
      .select("id, slug, name, category, logo_url, theme, is_active, is_open, phone, commission_percent, monthly_fee, sort_order, rating, rating_count")
      .order("sort_order"),
    sb.from("drivers").select("id, vehicle, plate, is_active, is_online, last_seen_at, profile:profiles(full_name, phone)"),
    sb.from("zones").select("*").order("sort_order"),
    sb.from("app_settings").select("dispatch_on, dispatch_timeout_minutes, driver_fee_percent, support_phone, exchange_rates").maybeSingle(),
  ]);
  for (const r of [b, d, z, s]) if (r.error) throw r.error;
  type DriverRow = { id: string; vehicle: string | null; plate: string | null; is_active: boolean; is_online: boolean; last_seen_at: string | null; profile: { full_name: string | null; phone: string | null } | null };
  return {
    businesses: (b.data ?? []).map((x) => ({
      ...(x as unknown as AdminBusiness),
      commission_percent: Number(x.commission_percent),
      monthly_fee: Number(x.monthly_fee),
      rating: Number(x.rating),
    })),
    drivers: ((d.data ?? []) as unknown as DriverRow[])
      .map((x) => ({
        id: x.id,
        name: x.profile?.full_name ?? "Repartidor",
        phone: x.profile?.phone ?? null,
        email: null,
        vehicle: x.vehicle,
        plate: x.plate,
        is_active: x.is_active,
        is_online: x.is_online,
        last_seen_at: x.last_seen_at,
      }))
      .sort((a, c) => a.name.localeCompare(c.name)),
    zones: (z.data ?? []).map((x) => ({ ...(x as Zone), delivery_fee: Number(x.delivery_fee) })),
    settings: s.data
      ? { ...(s.data as PlatformSettings), driver_fee_percent: Number(s.data.driver_fee_percent), exchange_rates: (s.data.exchange_rates ?? {}) as PlatformSettings["exchange_rates"] }
      : DEFAULT_SETTINGS,
  };
}

/** Cuentas con acceso a algún panel (con su correo, que solo está en Auth) */
export async function loadAccounts(directory: AdminDirectory): Promise<AdminAccount[]> {
  if (!isSupabaseConfigured) {
    return [
      { id: "demo-admin", email: "admin@deaquiatumesa.test", full_name: "Administrador", phone: null, role: "admin", business_id: null },
      ...directory.businesses.map((b) => ({
        id: `demo-${b.slug}`,
        email: `${b.slug}@deaquiatumesa.test`,
        full_name: `Dueño de ${b.name}`,
        phone: b.phone,
        role: "business_owner" as const,
        business_id: b.id,
      })),
      ...directory.drivers.map((d) => ({ id: d.id, email: d.email, full_name: d.name, phone: d.phone, role: "driver" as const, business_id: null })),
    ];
  }
  const sb = await getSupabaseServerClient();
  const { data, error } = await sb
    .from("profiles")
    .select("id, full_name, phone, role, business_id")
    .in("role", ["business_owner", "business_staff", "driver", "admin"])
    .order("full_name");
  if (error) throw error;
  const emails = new Map<string, string>();
  try {
    const admin = getSupabaseAdminClient();
    for (let page = 1; page <= 20; page++) {
      const { data: u, error: e } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (e) break;
      for (const x of u.users) if (x.email) emails.set(x.id, x.email);
      if (u.users.length < 200) break;
    }
  } catch {
    // sin clave de servicio: se muestran sin correo
  }
  return (data as Omit<AdminAccount, "email">[]).map((a) => ({ ...a, email: emails.get(a.id) ?? null }));
}
