import "server-only";
import { cache } from "react";
import type { Business } from "@/types/domain";
import { requireRole } from "./auth";
import { getSupabaseServerClient } from "./supabase/server";

/** Negocio del usuario con sesión (dueño o staff). El RLS garantiza que solo vea el suyo. */
export const getPanelContext = cache(async (nextPath: string) => {
  const profile = await requireRole(["business_owner", "business_staff"], nextPath);
  const supabase = await getSupabaseServerClient();
  const { data: business, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", profile.business_id!)
    .single();
  if (error) throw error;
  return { profile, business: business as Business };
});
