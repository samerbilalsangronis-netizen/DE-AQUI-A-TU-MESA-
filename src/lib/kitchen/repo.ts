"use client";
/**
 * Datos de la cocina. Con Supabase: lectura con RLS (el negocio solo ve SUS pedidos),
 * cambios con las RPC set_order_status / set_payment_verified y aviso en tiempo real
 * (Realtime sobre `orders`, filtrado por negocio). Sin Supabase: pedidos demo del navegador.
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  demoKitchenList,
  demoPanelHeartbeat,
  demoSetPaymentVerified,
  demoSetStatus,
  onDemoOrdersChange,
  PANEL_HEARTBEAT_MS,
} from "@/lib/orders/demo";
import type { KitchenOrder, KitchenRepo } from "./types";

const SELECT = `id, code, status, customer_name, customer_phone, address, address_reference, payment_method,
  payment_proof_url, payment_verified, cash_change_for, subtotal, delivery_fee, total, notes, prep_eta_minutes,
  cancel_reason, created_at, accepted_at, preparing_at, ready_at, picked_up_at, delivered_at, rejected_at, cancelled_at,
  zone:zones(name),
  driver:drivers(vehicle, profile:profiles(full_name, phone)),
  items:order_items(name_snapshot, quantity, unit_price, options, notes)`;

interface Row extends Omit<KitchenOrder, "zone_name" | "driver" | "items"> {
  zone: { name: string } | null;
  driver: { vehicle: string | null; profile: { full_name: string | null; phone: string | null } | null } | null;
  items: { name_snapshot: string; quantity: number; unit_price: number; options: { name: string }[]; notes: string | null }[];
}

const toOrder = (r: Row): KitchenOrder => ({
  ...r,
  subtotal: Number(r.subtotal),
  delivery_fee: Number(r.delivery_fee),
  total: Number(r.total),
  cash_change_for: r.cash_change_for == null ? null : Number(r.cash_change_for),
  zone_name: r.zone?.name ?? null,
  driver: r.driver ? { name: r.driver.profile?.full_name ?? null, phone: r.driver.profile?.phone ?? null, vehicle: r.driver.vehicle } : null,
  items: (r.items ?? []).map((i) => ({
    name: i.name_snapshot,
    quantity: i.quantity,
    unit_price: Number(i.unit_price),
    options: Array.isArray(i.options) ? i.options.map((o) => ({ name: o.name })) : [],
    notes: i.notes,
  })),
});

function supabaseRepo(businessId: string): KitchenRepo {
  const sb = getSupabaseBrowserClient();
  return {
    async list() {
      const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
      const { data, error } = await sb
        .from("orders")
        .select(SELECT)
        .eq("business_id", businessId)
        .or(`status.in.(pending,accepted,preparing,ready_for_pickup,picked_up),created_at.gte.${since}`)
        .order("created_at", { ascending: true })
        .limit(200);
      if (error) throw error;
      return (data as unknown as Row[]).map(toOrder);
    },
    subscribe(onChange, onStatus) {
      const channel = sb
        .channel(`kitchen:${businessId}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter: `business_id=eq.${businessId}` }, () => onChange())
        .subscribe((status) => {
          onStatus?.(status === "SUBSCRIBED");
          if (status === "SUBSCRIBED") onChange(); // al reconectar, por si se perdió algo
        });
      // red de seguridad: si Realtime se cae sin avisar, igual se actualiza
      const poll = setInterval(onChange, 30_000);
      return () => {
        clearInterval(poll);
        sb.removeChannel(channel);
      };
    },
    async setStatus(id, status, opts) {
      const { error } = await sb.rpc("set_order_status", {
        p_order_id: id,
        p_status: status,
        p_reason: opts?.reason ?? null,
        p_eta_minutes: opts?.eta ?? null,
      });
      if (error) throw error;
    },
    async setPaymentVerified(id, verified) {
      const { error } = await sb.rpc("set_payment_verified", { p_order_id: id, p_verified: verified });
      if (error) throw error;
    },
    async proofUrl(path) {
      const { data, error } = await sb.storage.from("payment-proofs").createSignedUrl(path, 600);
      if (error) return null;
      return data.signedUrl;
    },
  };
}

function demoRepo(businessId: string): KitchenRepo {
  return {
    async list() {
      return demoKitchenList(businessId);
    },
    subscribe(onChange, onStatus) {
      onStatus?.(true);
      demoPanelHeartbeat(businessId);
      const off = onDemoOrdersChange(onChange);
      // latido del panel + avance del repartidor simulado
      const t = setInterval(() => {
        demoPanelHeartbeat(businessId);
        onChange();
      }, PANEL_HEARTBEAT_MS);
      return () => {
        off();
        clearInterval(t);
      };
    },
    async setStatus(id, status, opts) {
      demoSetStatus(id, status, opts);
    },
    async setPaymentVerified(id, verified) {
      demoSetPaymentVerified(id, verified);
    },
    async proofUrl(path) {
      return path;
    },
  };
}

export const createKitchenRepo = (businessId: string): KitchenRepo =>
  isSupabaseConfigured ? supabaseRepo(businessId) : demoRepo(businessId);
