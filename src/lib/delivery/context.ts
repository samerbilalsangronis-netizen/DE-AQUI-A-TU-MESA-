import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { demoDriverAccount } from "@/config/demoAccounts";
import { requireRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Cookie del panel de repartidor de demostración (sin Supabase): id de la cuenta ("repartidor1") */
export const DEMO_DRIVER_COOKIE = "dam-demo-driver";

export interface DriverContext {
  driverId: string;
  name: string;
  demo: boolean;
}

/** Repartidor con sesión. Cada uno ve solo SUS entregas (RLS en orders y driver_earnings). */
export async function getDriverContext(nextPath: string): Promise<DriverContext> {
  if (!isSupabaseConfigured) {
    const id = (await cookies()).get(DEMO_DRIVER_COOKIE)?.value;
    const acc = id ? demoDriverAccount(id) : null;
    if (!acc) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    return { driverId: acc.id, name: acc.name, demo: true };
  }
  const profile = await requireRole(["driver"], nextPath);
  return { driverId: profile.id, name: profile.full_name ?? "Repartidor", demo: false };
}
