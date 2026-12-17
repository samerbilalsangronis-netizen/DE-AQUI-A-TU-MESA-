"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { getAccount, getKycMode } from "@/lib/account/api";
import { DEMO_ACCOUNT_EVENT } from "@/lib/account/demo";
import type { CustomerAccount, KycMode } from "@/lib/account/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const ACCOUNT_KEY = ["account"] as const;

/** Cuenta del cliente con sesión (null = sin sesión). Se refresca al entrar o salir. */
export function useAccount() {
  const qc = useQueryClient();
  // Hasta hidratar se muestra "cargando": así el HTML del servidor coincide con el primer render
  const hydrated = useHydrated();
  const q = useQuery<{ account: CustomerAccount | null; mode: KycMode }>({
    queryKey: ACCOUNT_KEY,
    queryFn: async () => {
      const [account, mode] = await Promise.all([getAccount(), getKycMode()]);
      return { account, mode };
    },
    staleTime: 60_000,
    retry: 1,
  });

  useEffect(() => {
    const refresh = () => qc.invalidateQueries({ queryKey: ACCOUNT_KEY });
    if (!isSupabaseConfigured) {
      window.addEventListener(DEMO_ACCOUNT_EVENT, refresh);
      window.addEventListener("storage", refresh);
      return () => {
        window.removeEventListener(DEMO_ACCOUNT_EVENT, refresh);
        window.removeEventListener("storage", refresh);
      };
    }
    const { data } = getSupabaseBrowserClient().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") refresh();
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);

  return {
    loading: !hydrated || q.isPending,
    account: hydrated ? (q.data?.account ?? null) : null,
    mode: q.data?.mode ?? "upload",
    refresh: () => qc.invalidateQueries({ queryKey: ACCOUNT_KEY }),
  };
}
