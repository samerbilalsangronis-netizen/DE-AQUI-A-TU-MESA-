"use client";
import { useEffect, useState } from "react";
import { readDemoMenu, sortMenu } from "@/lib/menu/repo";
import { readDemoSettings } from "@/lib/settings/repo";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { BusinessWithMenu } from "@/types/domain";

/**
 * Solo en modo demo: aplica a la tienda los cambios hechos en el panel de este navegador
 * (menú y ajustes guardados en localStorage). Con Supabase devuelve el negocio tal cual.
 */
export function useDemoBusiness<T extends { id: string } & Partial<Pick<BusinessWithMenu, "categories">>>(business: T): T {
  const [b, setB] = useState(business);
  useEffect(() => {
    if (isSupabaseConfigured) return setB(business);
    const apply = () => {
      const settings = readDemoSettings(business.id);
      const menu = "categories" in business ? readDemoMenu(business.id) : null;
      setB({ ...business, ...(settings ?? {}), ...(menu ? { categories: sortMenu(menu) } : {}) });
    };
    apply();
    window.addEventListener("dam-demo-business", apply);
    window.addEventListener("storage", apply);
    return () => {
      window.removeEventListener("dam-demo-business", apply);
      window.removeEventListener("storage", apply);
    };
  }, [business]);
  return b;
}
