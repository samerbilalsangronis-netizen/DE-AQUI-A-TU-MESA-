"use client";
/** Ajustes del negocio. Con Supabase: UPDATE con RLS (solo el dueño; un trigger impide tocar slug, comisión, etc.). */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Business } from "@/types/domain";

export type BusinessSettings = Pick<
  Business,
  | "is_open"
  | "opening_hours"
  | "avg_prep_minutes"
  | "min_order"
  | "phone"
  | "whatsapp"
  | "address"
  | "payment_info"
  | "accepted_payment_methods"
>;

export const demoBusinessKey = (businessId: string) => `dam-demo-business:${businessId}`;

/** Ajustes guardados en este navegador (modo demo) */
export function readDemoSettings(businessId: string): Partial<BusinessSettings> | null {
  try {
    const raw = localStorage.getItem(demoBusinessKey(businessId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveSettings(businessId: string, patch: Partial<BusinessSettings>): Promise<void> {
  if (!isSupabaseConfigured) {
    localStorage.setItem(demoBusinessKey(businessId), JSON.stringify({ ...readDemoSettings(businessId), ...patch }));
    window.dispatchEvent(new Event("dam-demo-business"));
    return;
  }
  const { error } = await getSupabaseBrowserClient().from("businesses").update(patch).eq("id", businessId);
  if (error) throw error;
}
