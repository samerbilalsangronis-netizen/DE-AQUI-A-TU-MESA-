"use client";
/**
 * Datos de métricas y reportes. Con Supabase: lectura de `orders` con RLS (un negocio
 * nunca ve pedidos de otro; el admin ve todos), por páginas de 1000. Sin Supabase:
 * pedidos demo del navegador.
 */
import { demoReportOrders } from "@/lib/orders/demo";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ReportOrder, ReportsRepo } from "./types";

const SELECT = `id, code, status, customer_name, customer_phone, address, address_reference, payment_method,
  payment_proof_url, payment_verified, cash_change_for, subtotal, delivery_fee, total, notes, prep_eta_minutes,
  cancel_reason, created_at, accepted_at, preparing_at, ready_at, picked_up_at, delivered_at, rejected_at, cancelled_at,
  business_id, driver_id, driver_earning,
  business:businesses(name),
  zone:zones(name),
  driver:drivers(vehicle, profile:profiles(full_name, phone)),
  items:order_items(name_snapshot, quantity, unit_price, options, notes)`;

interface Row {
  [k: string]: unknown;
  subtotal: number | string;
  delivery_fee: number | string;
  total: number | string;
  cash_change_for: number | string | null;
  driver_earning: number | string | null;
  business: { name: string } | null;
  zone: { name: string } | null;
  driver: { vehicle: string | null; profile: { full_name: string | null; phone: string | null } | null } | null;
  items: { name_snapshot: string; quantity: number; unit_price: number | string; options: { name: string }[]; notes: string | null }[];
}

const num = (v: number | string | null) => (v == null ? null : Number(v));

function toOrder(r: Row): ReportOrder {
  const { business, zone, driver, items, ...rest } = r;
  return {
    ...(rest as unknown as ReportOrder),
    subtotal: Number(r.subtotal),
    delivery_fee: Number(r.delivery_fee),
    total: Number(r.total),
    cash_change_for: num(r.cash_change_for),
    driver_earning: num(r.driver_earning),
    business_name: business?.name ?? "",
    zone_name: zone?.name ?? null,
    driver: driver ? { name: driver.profile?.full_name ?? null, phone: driver.profile?.phone ?? null, vehicle: driver.vehicle } : null,
    items: (items ?? []).map((i) => ({
      name: i.name_snapshot,
      quantity: i.quantity,
      unit_price: Number(i.unit_price),
      options: Array.isArray(i.options) ? i.options.map((o) => ({ name: o.name })) : [],
      notes: i.notes,
    })),
  };
}

const PAGE = 1000;

/** businessId: pedidos de ese negocio. null: todos (solo el admin los recibe por RLS). */
export function getReportsRepo(businessId: string | null): ReportsRepo {
  if (!isSupabaseConfigured) {
    return { orders: async (from, to) => demoReportOrders(businessId, from, to) };
  }
  const sb = getSupabaseBrowserClient();
  return {
    async orders(from, to) {
      const out: ReportOrder[] = [];
      for (let page = 0; ; page++) {
        let q = sb
          .from("orders")
          .select(SELECT)
          .gte("created_at", from.toISOString())
          .lt("created_at", to.toISOString())
          .order("created_at", { ascending: true })
          .range(page * PAGE, page * PAGE + PAGE - 1);
        if (businessId) q = q.eq("business_id", businessId);
        const { data, error } = await q;
        if (error) throw error;
        out.push(...(data as unknown as Row[]).map(toOrder));
        if (!data || data.length < PAGE) break;
      }
      return out;
    },
  };
}
