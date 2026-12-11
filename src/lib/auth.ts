import "server-only";
import { redirect } from "next/navigation";
import type { Profile, UserRole } from "@/types/domain";
import { getSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export interface SessionProfile extends Profile {
  email: string | null;
}

/** Perfil del usuario con sesión, o null. getUser() valida el JWT contra Supabase Auth. */
export async function getSessionProfile(): Promise<SessionProfile | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, business_id, avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return null;
  return { ...(profile as Profile), email: user.email ?? null };
}

/** Ruta de inicio según el rol */
export function homeForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "business_owner":
      return "/panel";
    case "business_staff":
      return "/panel/cocina";
    case "driver":
      return "/delivery";
    default:
      return "/";
  }
}

/**
 * Exige sesión y uno de los roles indicados. Si no hay sesión → /login.
 * Si el rol no corresponde → a su propio inicio (nunca a la zona ajena).
 */
export async function requireRole(roles: UserRole[], nextPath: string): Promise<SessionProfile> {
  if (!isSupabaseConfigured) redirect("/login?demo=1");
  const profile = await getSessionProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (!roles.includes(profile.role)) redirect(homeForRole(profile.role));
  return profile;
}
