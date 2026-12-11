import "server-only";
import { cache } from "react";
import type { Business, BusinessWithMenu, Zone } from "@/types/domain";
import { getSupabaseServerClient } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/env";
import { demoBusinesses, demoZones } from "./seed-adapter";

/**
 * Capa de datos del catálogo público.
 * Con Supabase configurado lee de la base de datos; si no, usa el seed (modo demo).
 */

const BUSINESS_COLUMNS =
  "id, slug, name, tagline, brand_phrase, brand_highlight, category, description, logo_url, cover_url, theme, phone, whatsapp, address, is_open, is_active, opening_hours, avg_prep_minutes, min_order, payment_info, accepted_payment_methods, rating, rating_count, sort_order";

/** Postgres devuelve `numeric` como string: lo convertimos a number. */
function num<T extends object>(row: T, keys: (keyof T)[]): T {
  const copy = { ...row };
  for (const k of keys) (copy as Record<keyof T, unknown>)[k] = Number(copy[k]);
  return copy;
}

export const getBusinesses = cache(async (): Promise<Business[]> => {
  if (!isSupabaseConfigured) {
    return demoBusinesses().map((b) => {
      const { categories, ...rest } = b;
      void categories;
      return rest;
    });
  }
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_COLUMNS)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((b) => num(b as Business, ["min_order", "rating"]));
});

export const getBusinessWithMenu = cache(async (slug: string): Promise<BusinessWithMenu | null> => {
  if (!isSupabaseConfigured) {
    return demoBusinesses().find((b) => b.slug === slug) ?? null;
  }
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(`${BUSINESS_COLUMNS}, categories(*, products(*, options:product_options(*)))`)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const b = num(data as unknown as BusinessWithMenu, ["min_order", "rating"]);
  b.categories = [...(b.categories ?? [])]
    .sort((x, y) => x.sort_order - y.sort_order)
    .map((c) => ({
      ...c,
      products: [...c.products]
        .sort((x, y) => x.sort_order - y.sort_order)
        .map((p) => ({
          ...num(p, ["price"]),
          options: [...p.options]
            .sort((x, y) => x.sort_order - y.sort_order)
            .map((o) => num(o, ["extra_price"])),
        })),
    }));
  return b;
});

export const getZones = cache(async (): Promise<Zone[]> => {
  if (!isSupabaseConfigured) return demoZones();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.from("zones").select("*").eq("is_active", true).order("sort_order");
  if (error) throw error;
  return (data ?? []).map((z) => num(z as Zone, ["delivery_fee"]));
});
