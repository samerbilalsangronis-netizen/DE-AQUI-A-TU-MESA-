"use client";
import { useEffect, useRef } from "react";
import { useAccount } from "@/hooks/useAccount";
import { claimOrders } from "@/lib/account/api";
import { fetchAccountOrders } from "@/lib/account/orders";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useMyOrders } from "@/stores/myOrders";

/**
 * Al entrar: pasa a la cuenta los pedidos hechos antes en este teléfono y trae los
 * pedidos de la cuenta hechos en otros teléfonos (para "Mis pedidos").
 */
export function AccountSync() {
  const { account } = useAccount();
  const done = useRef<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !account || done.current === account.id) return;
    done.current = account.id;
    const local = useMyOrders.getState().orders.map((o) => ({ code: o.code, token: o.token }));
    (async () => {
      await claimOrders(local).catch(() => 0);
      const mine = await fetchAccountOrders().catch(() => []);
      if (mine.length) useMyOrders.getState().merge(mine);
    })();
  }, [account]);

  return null;
}
