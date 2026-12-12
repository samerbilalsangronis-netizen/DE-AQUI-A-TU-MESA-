"use client";
import { useQueries } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Loader2, Receipt } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/hooks/useHydrated";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { fetchTracking } from "@/lib/orders/api";
import { trackingHref } from "@/lib/orders/links";
import { cn } from "@/lib/utils";
import { useMyOrders } from "@/stores/myOrders";
import type { OrderStatus } from "@/types/domain";
import { PullToRefresh } from "./PullToRefresh";

const FINAL: OrderStatus[] = ["delivered", "rejected", "cancelled"];
const TONE: Record<OrderStatus, string> = {
  pending: "bg-warning/15 text-warning",
  accepted: "bg-terracotta/15 text-terracotta",
  preparing: "bg-terracotta/15 text-terracotta",
  ready_for_pickup: "bg-terracotta/15 text-terracotta",
  picked_up: "bg-success/15 text-success",
  delivered: "bg-cream/5 text-muted",
  rejected: "bg-danger/15 text-danger",
  cancelled: "bg-danger/15 text-danger",
};

const dateLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  const t = d.toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit", hour12: true });
  return sameDay ? `Hoy, ${t}` : `${d.toLocaleDateString("es-VE", { day: "numeric", month: "short" })}, ${t}`;
};

/** "Mis pedidos": los pedidos hechos desde este teléfono, con su estado al día. */
export function MyOrders() {
  const hydrated = useHydrated();
  const orders = useMyOrders((s) => s.orders);
  const results = useQueries({
    queries: orders.map((o) => ({
      queryKey: ["tracking", o.code, o.token],
      queryFn: () => fetchTracking(o.code, o.token),
      enabled: hydrated,
      refetchInterval: (q: { state: { data?: { status: OrderStatus } | null } }) =>
        q.state.data && FINAL.includes(q.state.data.status) ? false : 15_000,
    })),
  });
  const refresh = () => Promise.all(results.map((r) => r.refetch()));

  return (
    <div className="min-h-dvh">
      <header className="glass pt-safe sticky top-0 z-30 border-b border-line">
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4">
          <h1 className="text-xl font-extrabold">Mis pedidos</h1>
        </div>
      </header>
      <PullToRefresh onRefresh={refresh}>
        <main className="mx-auto max-w-2xl px-4 pb-10 pt-4">
          {!hydrated ? (
            <div className="grid place-items-center py-24">
              <Loader2 className="h-6 w-6 animate-spin text-muted" />
            </div>
          ) : orders.length === 0 ? (
            <div className="grid place-items-center py-24 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-ink-2">
                <Receipt className="h-7 w-7 text-muted" />
              </span>
              <p className="mt-4 text-lg font-extrabold">Todavía no tienes pedidos</p>
              <p className="mt-1 max-w-xs text-sm text-muted">Cuando pidas algo, aquí vas a ver cómo va, paso a paso.</p>
              <Link href="/" className="pressable mt-6 inline-flex h-12 items-center rounded-full bg-terracotta px-6 font-bold text-ink">
                Explorar negocios
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-3 text-xs text-muted">Desliza hacia abajo para actualizar.</p>
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {orders.map((o, i) => {
                    const r = results[i];
                    const status = r?.data?.status;
                    const live = status && !FINAL.includes(status);
                    return (
                      <motion.li
                        key={o.code}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.04 } }}
                        exit={{ opacity: 0 }}
                      >
                        <Link href={trackingHref(o.code, o.token)} className="pressable flex items-center gap-3 rounded-2xl bg-ink-2 p-4 transition-colors hover:bg-cream/5">
                          <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: o.color }} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="truncate font-extrabold">{o.businessName}</span>
                              <span className="shrink-0 text-xs text-muted">{o.code}</span>
                            </span>
                            <span className="mt-0.5 block text-xs text-muted">
                              {dateLabel(o.createdAt)} · {o.itemsCount} {o.itemsCount === 1 ? "producto" : "productos"} · {formatPrice(o.total)}
                            </span>
                          </span>
                          {status ? (
                            <motion.span
                              key={status}
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold", TONE[status])}
                            >
                              {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
                              {ORDER_STATUS_LABEL[status]}
                            </motion.span>
                          ) : r?.isFetching ? (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted" />
                          ) : null}
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                        </Link>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </>
          )}
        </main>
      </PullToRefresh>
    </div>
  );
}
