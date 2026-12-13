"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { onDemoOrdersChange } from "@/lib/orders/demo";
import { addDays, startOfDayVE } from "@/lib/reports/metrics";
import { getReportsRepo } from "@/lib/reports/repo";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Pedidos de los días [from, to] (claves "YYYY-MM-DD", hora de Venezuela). businessId null = todos (admin). */
export function useReportOrders(businessId: string | null, from: string, to: string, opts?: { live?: boolean }) {
  const repo = useMemo(() => getReportsRepo(businessId), [businessId]);
  const qc = useQueryClient();
  const key = ["reports", businessId ?? "all", from, to];
  const q = useQuery({
    queryKey: key,
    queryFn: () => repo.orders(startOfDayVE(from), startOfDayVE(addDays(to, 1))),
    refetchInterval: opts?.live ? 30_000 : 120_000,
    staleTime: 15_000,
  });
  // demo: los pedidos viven en el navegador y avisan cuando cambian
  useEffect(() => {
    if (isSupabaseConfigured) return;
    return onDemoOrdersChange(() => qc.invalidateQueries({ queryKey: ["reports"] }));
  }, [qc]);
  return q;
}
