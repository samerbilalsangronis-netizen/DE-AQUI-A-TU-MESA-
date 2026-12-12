"use client";
/**
 * Datos del panel del repartidor.
 * Con Supabase: el RLS solo le deja ver los pedidos disponibles (sin asignar y despachables)
 * y los suyos; tomar un pedido es la RPC atómica accept_order_as_driver; aviso en vivo
 * con Realtime sobre `orders`. Sin Supabase: pedidos demo del navegador.
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  demoDriverAccept,
  demoDriverEarnings,
  demoDriverPhoto,
  demoDriverRelease,
  demoDriverSet,
  demoDriverSetStatus,
  demoDriverSnapshot,
  onDemoOrdersChange,
  PANEL_HEARTBEAT_MS,
} from "@/lib/orders/demo";
import type { DriverOrder, DriverRepo } from "./types";

/** Latido del repartidor (last_seen_at) */
export const HEARTBEAT_MS = 60_000;

const SELECT = `id, code, status, driver_id, customer_name, customer_phone, address, address_reference, lat, lng,
  payment_method, payment_verified, cash_change_for, subtotal, delivery_fee, total, driver_earning, notes,
  prep_eta_minutes, created_at, accepted_at, ready_at, picked_up_at, delivered_at, cancelled_at, cancel_reason,
  business:businesses(name, address, phone, logo_url, theme),
  zone:zones(name, eta_minutes),
  items:order_items(quantity)`;

interface Row {
  id: string;
  code: string;
  status: DriverOrder["status"];
  driver_id: string | null;
  customer_name: string;
  customer_phone: string;
  address: string;
  address_reference: string | null;
  lat: number | null;
  lng: number | null;
  payment_method: DriverOrder["payment_method"];
  payment_verified: boolean;
  cash_change_for: number | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  driver_earning: number | null;
  notes: string | null;
  prep_eta_minutes: number | null;
  created_at: string;
  accepted_at: string | null;
  ready_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  business: { name: string; address: string | null; phone: string | null; logo_url: string | null; theme: { primary?: string } | null } | null;
  zone: { name: string; eta_minutes: number } | null;
  items: { quantity: number }[];
}

function toOrder(r: Row, me: string, feePercent: number): DriverOrder {
  const fee = Number(r.delivery_fee);
  return {
    id: r.id,
    code: r.code,
    status: r.status,
    business: {
      name: r.business?.name ?? "Negocio",
      address: r.business?.address ?? null,
      phone: r.business?.phone ?? null,
      logo_url: r.business?.logo_url ?? null,
      color: r.business?.theme?.primary ?? null,
    },
    zone_name: r.zone?.name ?? null,
    zone_eta: r.zone?.eta_minutes ?? null,
    customer_name: r.customer_name,
    customer_phone: r.customer_phone,
    address: r.address,
    address_reference: r.address_reference,
    lat: r.lat,
    lng: r.lng,
    payment_method: r.payment_method,
    payment_verified: r.payment_verified,
    cash_change_for: r.cash_change_for == null ? null : Number(r.cash_change_for),
    subtotal: Number(r.subtotal),
    delivery_fee: fee,
    total: Number(r.total),
    earning: r.driver_earning != null ? Number(r.driver_earning) : Math.round((fee * feePercent) / 100),
    notes: r.notes,
    prep_eta_minutes: r.prep_eta_minutes,
    items_count: (r.items ?? []).reduce((s, i) => s + i.quantity, 0),
    created_at: r.created_at,
    accepted_at: r.accepted_at,
    ready_at: r.ready_at,
    picked_up_at: r.picked_up_at,
    delivered_at: r.delivered_at,
    cancelled_at: r.cancelled_at,
    cancel_reason: r.cancel_reason,
    mine: r.driver_id === me,
  };
}

function supabaseRepo(me: string): DriverRepo {
  const sb = getSupabaseBrowserClient();
  return {
    async snapshot() {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const [settings, driver, available, mine] = await Promise.all([
        sb.from("app_settings").select("dispatch_timeout_minutes, driver_fee_percent").maybeSingle(),
        sb.from("drivers").select("is_online").eq("id", me).maybeSingle(),
        // El RLS (orders_read_driver_available) ya limita a los despachables sin asignar
        sb.from("orders").select(SELECT).is("driver_id", null).in("status", ["accepted", "preparing", "ready_for_pickup"]).order("created_at").limit(50),
        sb
          .from("orders")
          .select(SELECT)
          .eq("driver_id", me)
          .or(`status.in.(accepted,preparing,ready_for_pickup,picked_up),updated_at.gte.${startOfDay.toISOString()}`)
          .order("created_at")
          .limit(100),
      ]);
      for (const r of [settings, driver, available, mine]) if (r.error) throw r.error;
      const pct = Number(settings.data?.driver_fee_percent ?? 100);
      const rows = (mine.data as unknown as Row[]).map((r) => toOrder(r, me, pct));
      return {
        online: !!driver.data?.is_online,
        available: (available.data as unknown as Row[]).map((r) => toOrder(r, me, pct)),
        active: rows.filter((o) => ["accepted", "preparing", "ready_for_pickup", "picked_up"].includes(o.status)),
        today: rows
          .filter((o) => ["delivered", "cancelled", "rejected"].includes(o.status))
          .sort((a, b) => (b.delivered_at ?? b.cancelled_at ?? "").localeCompare(a.delivered_at ?? a.cancelled_at ?? "")),
        dispatchTimeout: Number(settings.data?.dispatch_timeout_minutes ?? 3),
      };
    },
    async earnings(from, to) {
      const { data, error } = await sb.rpc("driver_earnings", { p_driver_id: me, p_from: from.toISOString(), p_to: to.toISOString() });
      if (error) throw error;
      const d = data as { deliveries: number; earned: number; cash_to_remit: number; by_day: { day: string; deliveries: number; earned: number }[] };
      return {
        deliveries: Number(d.deliveries),
        earned: Number(d.earned),
        cash_to_remit: Number(d.cash_to_remit),
        by_day: (d.by_day ?? []).map((x) => ({ day: x.day, deliveries: Number(x.deliveries), earned: Number(x.earned) })),
      };
    },
    subscribe(onChange, onStatus) {
      // Sin filtro: el RLS de Realtime solo entrega los cambios de pedidos que este repartidor puede ver
      const channel = sb
        .channel(`driver:${me}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => onChange())
        .subscribe((status) => {
          onStatus?.(status === "SUBSCRIBED");
          if (status === "SUBSCRIBED") onChange();
        });
      // red de seguridad: un pedido que deja de estar disponible ya no llega por Realtime
      const poll = setInterval(onChange, 15_000);
      return () => {
        clearInterval(poll);
        sb.removeChannel(channel);
      };
    },
    async setOnline(online) {
      const { error } = await sb.rpc("set_driver_online", { p_online: online });
      if (error) throw error;
    },
    async heartbeat() {
      await sb.rpc("driver_heartbeat", {});
    },
    async accept(id) {
      const { error } = await sb.rpc("accept_order_as_driver", { p_order_id: id });
      if (error) throw error;
    },
    async release(id, reason) {
      const { error } = await sb.rpc("release_order_as_driver", { p_order_id: id, p_reason: reason });
      if (error) throw error;
    },
    async setStatus(id, status) {
      const { error } = await sb.rpc("set_order_status", { p_order_id: id, p_status: status, p_reason: null, p_eta_minutes: null });
      if (error) throw error;
    },
    async uploadPhoto(id, file) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${id}/${crypto.randomUUID()}.${ext}`;
      const up = await sb.storage.from("delivery-photos").upload(path, file, { contentType: file.type || "image/jpeg" });
      if (up.error) throw up.error;
      const { error } = await sb.rpc("set_delivery_photo", { p_order_id: id, p_photo_url: path });
      if (error) throw error;
    },
  };
}

function demoRepo(me: string): DriverRepo {
  return {
    async snapshot() {
      return demoDriverSnapshot(me);
    },
    async earnings(from, to) {
      return demoDriverEarnings(me, from, to);
    },
    subscribe(onChange, onStatus) {
      onStatus?.(true);
      const off = onDemoOrdersChange(onChange);
      // reloj de la demo: avance automático de la cocina y latido del panel
      const t = setInterval(onChange, PANEL_HEARTBEAT_MS);
      return () => {
        off();
        clearInterval(t);
      };
    },
    async setOnline(online) {
      demoDriverSet(me, online);
    },
    async heartbeat() {
      const s = demoDriverSnapshot(me);
      if (s.online) demoDriverSet(me, true);
    },
    accept: (id) => demoDriverAccept(id, me),
    release: (id, reason) => demoDriverRelease(id, me, reason),
    setStatus: (id, status) => demoDriverSetStatus(id, me, status),
    uploadPhoto: (id, file) => demoDriverPhoto(id, me, file),
  };
}

export const createDriverRepo = (driverId: string): DriverRepo =>
  isSupabaseConfigured ? supabaseRepo(driverId) : demoRepo(driverId);

/** Cada cuánto renovar la presencia: en demo más seguido (el pedido decide al crearse si hay repartidores) */
export const presenceEvery = () => (isSupabaseConfigured ? HEARTBEAT_MS : PANEL_HEARTBEAT_MS);
