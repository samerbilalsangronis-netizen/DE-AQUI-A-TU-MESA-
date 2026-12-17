"use client";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { MyOrder } from "@/stores/myOrders";

/** Últimos pedidos de la cuenta (RLS: el cliente solo ve los suyos) */
export async function fetchAccountOrders(): Promise<MyOrder[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from("orders")
    .select("code, tracking_token, total, created_at, business:businesses(name, slug, theme), order_items(quantity)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  type Row = {
    code: string;
    tracking_token: string;
    total: number | string;
    created_at: string;
    business: { name: string; slug: string; theme: { primary?: string } } | null;
    order_items: { quantity: number }[];
  };
  return ((data ?? []) as unknown as Row[]).map((o) => ({
    code: o.code,
    token: o.tracking_token,
    businessName: o.business?.name ?? "Pedido",
    businessSlug: o.business?.slug ?? "",
    color: o.business?.theme?.primary ?? "#E85D04",
    total: Number(o.total),
    itemsCount: o.order_items.reduce((s, i) => s + i.quantity, 0),
    createdAt: o.created_at,
  }));
}
