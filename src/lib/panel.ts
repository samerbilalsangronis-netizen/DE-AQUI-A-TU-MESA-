import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Business, UserRole } from "@/types/domain";
import { requireRole, type SessionProfile } from "./auth";
import { getBusinessWithMenu } from "./data/catalog";
import { getSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

/** Cookie del panel de demostración (sin Supabase): slug del negocio que se está probando */
export const DEMO_PANEL_COOKIE = "dam-demo-panel";

export interface PanelContext {
  profile: SessionProfile;
  business: Business;
  isOwner: boolean;
  demo: boolean;
}

/**
 * Negocio del usuario con sesión (dueño o staff). El RLS garantiza que solo vea el suyo.
 * Sin Supabase: panel de demostración del negocio elegido en /login (los datos viven en el navegador).
 */
export const getPanelContext = cache(async (nextPath: string, roles: UserRole[] = ["business_owner", "business_staff"]): Promise<PanelContext> => {
  if (!isSupabaseConfigured) {
    const slug = (await cookies()).get(DEMO_PANEL_COOKIE)?.value;
    const b = slug ? await getBusinessWithMenu(slug) : null;
    if (!b) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    const { categories, ...business } = b;
    void categories;
    return {
      business,
      isOwner: true,
      demo: true,
      profile: {
        id: "demo",
        full_name: `Dueño de ${b.name}`,
        phone: null,
        role: "business_owner",
        business_id: b.id,
        avatar_url: null,
        email: null,
      },
    };
  }
  const profile = await requireRole(roles, nextPath);
  const supabase = await getSupabaseServerClient();
  const { data: business, error } = await supabase.from("businesses").select("*").eq("id", profile.business_id!).single();
  if (error) throw error;
  const b = business as Business;
  return {
    profile,
    business: { ...b, min_order: Number(b.min_order), rating: Number(b.rating) },
    isOwner: profile.role === "business_owner",
    demo: false,
  };
});
