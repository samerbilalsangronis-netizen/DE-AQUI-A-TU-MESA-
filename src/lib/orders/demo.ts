/**
 * Modo demo (sin Supabase): los pedidos se guardan en este navegador (localStorage)
 * con las mismas validaciones y códigos de error que las RPC de la base de datos.
 *
 * - Si el panel de cocina de ese negocio está abierto (en otra pestaña), el pedido
 *   espera a que la cocina lo acepte, como en la vida real.
 * - Si no, avanza solo: Aceptado (15 s) → En preparación (30 s) → Listo (1:30)
 *   → En camino (2:00) → Entregado (3:00).
 * - Si hay un repartidor de prueba disponible (panel /delivery abierto), el pedido le aparece
 *   para aceptarlo ("el primero que acepta, se lo lleva", con bloqueo entre pestañas).
 *   Si no hay ninguno, un repartidor simulado retira 30 s después de "Listo" y entrega 1 min después.
 */
import { SEED_DRIVERS } from "@/config/businesses.seed";
import type { DriverEarnings, DriverOrder } from "@/lib/delivery/types";
import type { KitchenOrder } from "@/lib/kitchen/types";
import type { ReportOrder } from "@/lib/reports/types";
import type { BusinessTheme, OrderStatus } from "@/types/domain";
import type { CheckoutInput, DemoContext, OrderTracking, PlacedOrder } from "./types";
import { PROOF_METHODS } from "./types";

const KEY = "dam-demo-orders";
const PANEL_KEY = (businessId: string) => `dam-demo-panel:${businessId}`;
/** El panel avisa que está abierto cada pocos segundos */
export const PANEL_HEARTBEAT_MS = 4000;

const AUTO: [OrderStatus, keyof OrderTracking, number][] = [
  ["accepted", "accepted_at", 15],
  ["preparing", "preparing_at", 30],
  ["ready_for_pickup", "ready_at", 90],
  ["picked_up", "picked_up_at", 120],
  ["delivered", "delivered_at", 180],
];
const DRIVER_PICKUP_S = 30;
const DRIVER_DELIVER_S = 60;

interface DemoOrder {
  token: string;
  businessId: string;
  /** true: lo maneja el panel de cocina (no avanza solo hasta "Listo") */
  manual: boolean;
  /** true: lo lleva un repartidor de prueba real (no el simulado) */
  driverMode?: boolean;
  /** Repartidor de prueba asignado (ej. "repartidor1") */
  driverId?: string | null;
  driverAssignedAt?: string | null;
  photo?: string | null;
  /** Dirección del negocio (para que el repartidor sepa dónde retirar) */
  businessAddress?: string | null;
  base: OrderTracking;
  extra: {
    customer_phone: string;
    address_reference: string | null;
    proof: string | null;
    cash_change_for: number | null;
    notes: string | null;
  };
  review?: { business: number; driver?: number; comment?: string };
  /** Historial de ejemplo para las métricas (se puede borrar) */
  sample?: boolean;
}

function load(): Record<string, DemoOrder> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
const save = (all: Record<string, DemoOrder>) => {
  localStorage.setItem(KEY, JSON.stringify(all));
  // misma pestaña: el evento "storage" solo llega a las otras
  window.dispatchEvent(new Event("dam-demo-orders"));
};

/**
 * Bloqueo entre pestañas (Web Locks): leer-modificar-guardar sin que otra pestaña
 * escriba en medio. Es lo que hace atómico el "primero que acepta" en la demo.
 */
async function withLock<T>(fn: () => T): Promise<T> {
  const locks = typeof navigator !== "undefined" ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
  if (!locks) return fn();
  return locks.request(KEY, async () => fn()) as Promise<T>;
}

/** Cambios en los pedidos demo (esta pestaña y las demás) */
export function onDemoOrdersChange(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  window.addEventListener("dam-demo-orders", cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("dam-demo-orders", cb);
  };
}

export function demoPanelHeartbeat(businessId: string) {
  localStorage.setItem(PANEL_KEY(businessId), String(Date.now()));
}
const panelIsOpen = (businessId: string) => Date.now() - Number(localStorage.getItem(PANEL_KEY(businessId)) ?? 0) < PANEL_HEARTBEAT_MS * 3;

/** Comprobante reducido (máx. 900 px, JPEG) para que quepa en localStorage */
async function shrinkProof(file: File): Promise<string | null> {
  if (!file.type.startsWith("image/")) return null;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.72);
  } catch {
    return null;
  }
}

const fail = (code: string, msg: string): never => {
  throw new Error(`${code}: ${msg}`);
};

export async function demoPlaceOrder(input: CheckoutInput, ctx: DemoContext): Promise<PlacedOrder> {
  if (!ctx.isOpen) fail("DAM_BUSINESS_CLOSED", `${ctx.business.name} está cerrado en este momento`);
  if (!input.items.length) fail("DAM_EMPTY_CART", "Tu carrito está vacío");
  if (PROOF_METHODS.includes(input.payment.method) && !input.payment.proof) {
    fail("DAM_PROOF_REQUIRED", "Adjunta la captura del comprobante de pago");
  }
  const subtotal = ctx.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  if (subtotal < ctx.minOrder) fail("DAM_MIN_ORDER", `El pedido mínimo en ${ctx.business.name} es de $${ctx.minOrder}`);
  const proof = input.payment.proof ? await shrinkProof(input.payment.proof) : null;

  const all = load();
  let code: string;
  do code = `DAM-${1000 + Math.floor(Math.random() * 9000)}`;
  while (all[code]);
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const now = new Date().toISOString();
  all[code] = {
    token,
    businessId: input.businessId,
    manual: panelIsOpen(input.businessId),
    driverMode: driversOnline(),
    businessAddress: ctx.businessAddress ?? null,
    base: {
      id,
      code,
      status: "pending",
      customer_name: input.customer.name,
      address: input.customer.address,
      payment_method: input.payment.method,
      payment_verified: false,
      subtotal,
      delivery_fee: ctx.zone.delivery_fee,
      total: subtotal + ctx.zone.delivery_fee,
      prep_eta_minutes: null,
      cancel_reason: null,
      created_at: now,
      accepted_at: null,
      preparing_at: null,
      ready_at: null,
      picked_up_at: null,
      delivered_at: null,
      rejected_at: null,
      cancelled_at: null,
      zone: { name: ctx.zone.name, eta_minutes: ctx.zone.eta_minutes },
      business: ctx.business,
      driver: null,
      items: ctx.items,
      reviewed: false,
    },
    extra: {
      customer_phone: input.customer.phone,
      address_reference: input.customer.address_reference ?? null,
      proof,
      cash_change_for: input.payment.cash_change_for ?? null,
      notes: input.notes ?? null,
    },
  };
  try {
    save(all);
  } catch {
    // localStorage lleno: guardamos sin la imagen del comprobante
    all[code].extra.proof = null;
    save(all);
  }
  return { id, code, tracking_token: token, subtotal, delivery_fee: ctx.zone.delivery_fee, total: subtotal + ctx.zone.delivery_fee };
}

const at = (iso: string, sec: number) => new Date(new Date(iso).getTime() + sec * 1000).toISOString();

const RANK: Partial<Record<OrderStatus, number>> = { pending: 0, accepted: 1, preparing: 2, ready_for_pickup: 3, picked_up: 4, delivered: 5 };

/** Estado actual de un pedido demo (aplica el avance automático y el repartidor simulado) */
function resolve(o: DemoOrder): OrderTracking {
  const t: OrderTracking = { ...o.base, reviewed: !!o.review };
  const now = Date.now();
  const closed = ["rejected", "cancelled"].includes(t.status);
  if (!o.manual && !closed) {
    const elapsed = (now - new Date(t.created_at).getTime()) / 1000;
    for (const [status, key, sec] of AUTO) {
      if (elapsed < sec) break;
      // con repartidor real, la cocina automática llega hasta "Listo" y el resto lo hace él
      if (o.driverMode && RANK[status]! > RANK.ready_for_pickup!) break;
      if (RANK[status]! <= (RANK[t.status] ?? 0)) continue;
      t.status = status;
      (t as unknown as Record<string, unknown>)[key] = at(t.created_at, sec);
    }
    if (t.accepted_at) t.prep_eta_minutes ??= 15;
  } else if (!o.driverMode && t.ready_at && (t.status === "ready_for_pickup" || t.status === "picked_up")) {
    const since = (now - new Date(t.ready_at).getTime()) / 1000;
    if (since >= DRIVER_PICKUP_S) {
      t.status = "picked_up";
      t.picked_up_at = at(t.ready_at, DRIVER_PICKUP_S);
    }
    if (since >= DRIVER_PICKUP_S + DRIVER_DELIVER_S) {
      t.status = "delivered";
      t.delivered_at = at(t.ready_at, DRIVER_PICKUP_S + DRIVER_DELIVER_S);
    }
  }
  const d = o.driverId ? demoDriver(o.driverId) : !o.driverMode && t.picked_up_at ? SEED_DRIVERS[0] : null;
  t.driver = d ? { name: d.fullName, phone: d.phone, vehicle: d.vehicle } : null;
  return t;
}

export function demoTracking(code: string, token: string | null): OrderTracking | null {
  const o = load()[code.toUpperCase()];
  if (!o || !token || token !== o.token) return null;
  return resolve(o);
}

export function demoSubmitReview(code: string, token: string, business: number, driver?: number, comment?: string) {
  const all = load();
  const o = all[code.toUpperCase()];
  if (!o || o.token !== token) fail("DAM_ORDER_NOT_FOUND", "El pedido no existe");
  if (resolve(o).status !== "delivered") fail("DAM_NOT_DELIVERED", "Podrás calificar cuando recibas tu pedido");
  if (o.review) fail("DAM_ALREADY_REVIEWED", "Ya calificaste este pedido");
  o.review = { business, driver, comment };
  save(all);
}

// ---------------------------------------------------------------------------
// Cocina (panel del negocio) en modo demo
// ---------------------------------------------------------------------------

function toKitchen(o: DemoOrder, t: OrderTracking): KitchenOrder {
  return {
    id: t.id,
    code: t.code,
    status: t.status,
    customer_name: t.customer_name,
    customer_phone: o.extra.customer_phone,
    address: t.address,
    address_reference: o.extra.address_reference,
    zone_name: t.zone?.name ?? null,
    payment_method: t.payment_method,
    payment_proof_url: o.extra.proof,
    payment_verified: t.payment_verified,
    cash_change_for: o.extra.cash_change_for,
    subtotal: t.subtotal,
    delivery_fee: t.delivery_fee,
    total: t.total,
    notes: o.extra.notes,
    prep_eta_minutes: t.prep_eta_minutes,
    cancel_reason: t.cancel_reason,
    created_at: t.created_at,
    accepted_at: t.accepted_at,
    preparing_at: t.preparing_at,
    ready_at: t.ready_at,
    picked_up_at: t.picked_up_at,
    delivered_at: t.delivered_at,
    rejected_at: t.rejected_at,
    cancelled_at: t.cancelled_at,
    driver: t.driver,
    items: t.items,
  };
}

export function demoKitchenList(businessId: string): KitchenOrder[] {
  const since = Date.now() - 12 * 3600 * 1000;
  return Object.values(load())
    .filter((o) => o.businessId === businessId)
    .map((o) => ({ o, t: resolve(o) }))
    .filter(({ t }) => new Date(t.created_at).getTime() > since || !["delivered", "rejected", "cancelled"].includes(t.status))
    .map(({ o, t }) => toKitchen(o, t));
}

// ---------------------------------------------------------------------------
// Métricas y reportes en modo demo
// ---------------------------------------------------------------------------

/** Pedidos de un negocio (o de todos si businessId es null) creados en [from, to) */
export function demoReportOrders(businessId: string | null, from: Date, to: Date): ReportOrder[] {
  return Object.values(load())
    .filter((o) => !businessId || o.businessId === businessId)
    .map((o) => ({ o, t: resolve(o) }))
    .filter(({ t }) => {
      const c = new Date(t.created_at).getTime();
      return c >= from.getTime() && c < to.getTime();
    })
    .map(({ o, t }) => ({
      ...toKitchen(o, t),
      business_id: o.businessId,
      business_name: t.business?.name ?? "Negocio",
      driver_id: o.driverId ?? (t.driver ? "simulado" : null),
      driver_earning: t.driver ? t.delivery_fee : null,
      sample: !!o.sample,
    }))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export interface DemoSampleBusiness {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  whatsapp: string | null;
  logo_url: string | null;
  theme: BusinessTheme;
  products: { name: string; price: number }[];
}

/**
 * Historial de ejemplo (solo demo) para ver las métricas con datos: pedidos de los
 * últimos `days` días con horas pico al mediodía y en la noche, algunos rechazos y
 * cancelaciones, y los 3 repartidores de prueba. Se marcan como `sample` para borrarlos.
 */
export function demoSeedHistory(businesses: DemoSampleBusiness[], zones: { name: string; delivery_fee: number; eta_minutes: number }[], days = 30) {
  const all = load();
  const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
  const HOURS = [11, 12, 12, 13, 13, 13, 14, 15, 17, 18, 19, 19, 19, 20, 20, 21, 22];
  const METHODS = ["efectivo_cop", "efectivo_cop", "pago_movil", "pago_movil", "pago_movil", "efectivo_usd", "zelle", "binance", "efectivo_bs"] as const;
  const NAMES = ["María", "José", "Luis", "Carmen", "Andrés", "Daniela", "Pedro", "Yuleidy", "Carlos", "Ana", "Jesús", "Rosa"];
  const iso = (d: Date, min = 0) => new Date(d.getTime() + min * 60000).toISOString();
  for (const b of businesses) {
    if (!b.products.length) continue;
    for (let back = days - 1; back >= 0; back--) {
      const day = new Date();
      day.setDate(day.getDate() - back);
      const weekend = [0, 5, 6].includes(day.getDay());
      const n = rnd(weekend ? 6 : 2, weekend ? 14 : 8);
      for (let k = 0; k < n; k++) {
        const created = new Date(day);
        created.setHours(pick(HOURS), rnd(0, 59), rnd(0, 59), 0);
        if (created.getTime() > Date.now() - 60 * 60000) continue; // nada en la última hora
        const items = Array.from({ length: rnd(1, 3) }, () => {
          const p = pick(b.products);
          return { name: p.name, quantity: rnd(1, 2), unit_price: p.price, options: [], notes: null };
        });
        const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
        const zone = pick(zones);
        const roll = Math.random();
        const status: OrderStatus = roll < 0.05 ? "rejected" : roll < 0.09 ? "cancelled" : "delivered";
        const prep = rnd(10, 28);
        const driverIdx = rnd(1, SEED_DRIVERS.length);
        let code: string;
        do code = `DAM-${rnd(1000, 9999)}`;
        while (all[code]);
        const delivered = status === "delivered";
        all[code] = {
          token: crypto.randomUUID(),
          businessId: b.id,
          manual: true,
          driverMode: true,
          driverId: delivered ? `repartidor${driverIdx}` : null,
          driverAssignedAt: delivered ? iso(created, 3) : null,
          sample: true,
          base: {
            id: crypto.randomUUID(),
            code,
            status,
            customer_name: pick(NAMES),
            address: "Dirección de ejemplo",
            payment_method: pick(METHODS),
            payment_verified: true,
            subtotal,
            delivery_fee: zone.delivery_fee,
            total: subtotal + zone.delivery_fee,
            prep_eta_minutes: 15,
            cancel_reason: status === "rejected" ? "Se acabó un ingrediente" : status === "cancelled" ? "El cliente canceló" : null,
            created_at: iso(created),
            accepted_at: status === "rejected" ? null : iso(created, 2),
            preparing_at: status === "rejected" ? null : iso(created, 3),
            ready_at: delivered ? iso(created, 2 + prep) : null,
            picked_up_at: delivered ? iso(created, 7 + prep) : null,
            delivered_at: delivered ? iso(created, 7 + prep + rnd(8, 20)) : null,
            rejected_at: status === "rejected" ? iso(created, 3) : null,
            cancelled_at: status === "cancelled" ? iso(created, 6) : null,
            zone: { name: zone.name, eta_minutes: zone.eta_minutes },
            business: { name: b.name, slug: b.slug, phone: b.phone, whatsapp: b.whatsapp, logo_url: b.logo_url, theme: b.theme },
            driver: null,
            items,
            reviewed: false,
          },
          extra: { customer_phone: "0414-0000000", address_reference: null, proof: null, cash_change_for: null, notes: null },
        };
      }
    }
  }
  save(all);
}

/** Borra el historial de ejemplo (deja los pedidos de prueba hechos a mano) */
export function demoClearSamples(businessId?: string) {
  const all = load();
  for (const [k, o] of Object.entries(all)) if (o.sample && (!businessId || o.businessId === businessId)) delete all[k];
  save(all);
}

export function demoHasSamples(businessId?: string) {
  return Object.values(load()).some((o) => o.sample && (!businessId || o.businessId === businessId));
}

/** Mismas transiciones permitidas que set_order_status para un miembro del negocio */
const BUSINESS_TRANSITIONS: [OrderStatus, OrderStatus][] = [
  ["pending", "accepted"],
  ["pending", "rejected"],
  ["accepted", "preparing"],
  ["accepted", "ready_for_pickup"],
  ["preparing", "ready_for_pickup"],
  ["accepted", "cancelled"],
  ["preparing", "cancelled"],
  ["ready_for_pickup", "cancelled"],
];
const STAMP: Partial<Record<OrderStatus, keyof OrderTracking>> = {
  accepted: "accepted_at",
  preparing: "preparing_at",
  ready_for_pickup: "ready_at",
  rejected: "rejected_at",
  cancelled: "cancelled_at",
};

function findById(all: Record<string, DemoOrder>, id: string) {
  const o = Object.values(all).find((x) => x.base.id === id);
  if (!o) fail("DAM_ORDER_NOT_FOUND", "El pedido no existe");
  return o!;
}

export function demoSetStatus(id: string, status: OrderStatus, opts?: { reason?: string; eta?: number }) {
  const all = load();
  const o = findById(all, id);
  // a partir de aquí lo maneja la cocina: se congela el estado que ya tenía
  if (!o.manual) {
    freeze(o);
    o.manual = true;
  }
  const current = resolve(o).status;
  if (!BUSINESS_TRANSITIONS.some(([a, b]) => a === current && b === status)) {
    fail("DAM_INVALID_TRANSITION", `No se puede pasar de ${current} a ${status}`);
  }
  if ((status === "rejected" || status === "cancelled") && !opts?.reason?.trim()) fail("DAM_REASON_REQUIRED", "Indica el motivo");
  o.base.status = status;
  const k = STAMP[status];
  if (k) (o.base as unknown as Record<string, unknown>)[k] = new Date().toISOString();
  if (status === "accepted" && opts?.eta) o.base.prep_eta_minutes = opts.eta;
  if (status === "rejected" || status === "cancelled") o.base.cancel_reason = opts!.reason!.trim().slice(0, 300);
  save(all);
}

export function demoSetPaymentVerified(id: string, verified: boolean) {
  const all = load();
  findById(all, id).base.payment_verified = verified;
  save(all);
}

/** Fija en `base` el estado calculado (antes de que una persona lo cambie a mano) */
function freeze(o: DemoOrder) {
  const r = resolve(o);
  o.base = { ...r, driver: null, reviewed: o.base.reviewed };
}

// ---------------------------------------------------------------------------
// Repartidores de prueba (panel /delivery) en modo demo
// ---------------------------------------------------------------------------

const DRIVER_KEY = (driverId: string) => `dam-demo-driver:${driverId}`;
/** Minutos sin que nadie acepte antes de volver a alertar (app_settings.dispatch_timeout_minutes) */
export const DEMO_DISPATCH_TIMEOUT = 3;

/** "repartidor2" → datos del segundo repartidor del seed */
export function demoDriver(driverId: string) {
  const n = Number(driverId.replace(/\D/g, ""));
  return SEED_DRIVERS[n - 1] ?? null;
}

export function demoDriverOnline(driverId: string): boolean {
  try {
    return JSON.parse(localStorage.getItem(DRIVER_KEY(driverId)) ?? "{}").online === true;
  } catch {
    return false;
  }
}

/** Disponible + latido (el panel abierto lo renueva cada pocos segundos) */
export function demoDriverSet(driverId: string, online: boolean) {
  localStorage.setItem(DRIVER_KEY(driverId), JSON.stringify({ online, seen: Date.now() }));
  window.dispatchEvent(new Event("dam-demo-orders"));
}

/** ¿Hay algún repartidor de prueba disponible con su panel abierto? */
function driversOnline(): boolean {
  return SEED_DRIVERS.some((_, i) => {
    try {
      const v = JSON.parse(localStorage.getItem(DRIVER_KEY(`repartidor${i + 1}`)) ?? "{}");
      return v.online === true && Date.now() - Number(v.seen ?? 0) < PANEL_HEARTBEAT_MS * 3;
    } catch {
      return false;
    }
  });
}

const DISPATCHABLE: OrderStatus[] = ["accepted", "preparing", "ready_for_pickup"];

function toDriverOrder(o: DemoOrder, t: OrderTracking, me: string): DriverOrder {
  return {
    id: t.id,
    code: t.code,
    status: t.status,
    business: {
      name: t.business?.name ?? "Negocio",
      address: o.businessAddress ?? null,
      phone: t.business?.phone ?? null,
      logo_url: t.business?.logo_url ?? null,
      color: t.business?.theme?.primary ?? null,
    },
    zone_name: t.zone?.name ?? null,
    zone_eta: t.zone?.eta_minutes ?? null,
    customer_name: t.customer_name,
    customer_phone: o.extra.customer_phone,
    address: t.address,
    address_reference: o.extra.address_reference,
    lat: null,
    lng: null,
    payment_method: t.payment_method,
    payment_verified: t.payment_verified,
    cash_change_for: o.extra.cash_change_for,
    subtotal: t.subtotal,
    delivery_fee: t.delivery_fee,
    total: t.total,
    earning: t.delivery_fee,
    notes: o.extra.notes,
    prep_eta_minutes: t.prep_eta_minutes,
    items_count: t.items.reduce((s, i) => s + i.quantity, 0),
    created_at: t.created_at,
    accepted_at: t.accepted_at,
    ready_at: t.ready_at,
    picked_up_at: t.picked_up_at,
    delivered_at: t.delivered_at,
    cancelled_at: t.cancelled_at ?? t.rejected_at,
    cancel_reason: t.cancel_reason,
    mine: o.driverId === me,
  };
}

export function demoDriverSnapshot(me: string) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const rows = Object.values(load()).map((o) => ({ o, t: resolve(o) }));
  const available = rows
    // los que ya retiró el repartidor simulado no se ofrecen
    .filter(({ o, t }) => !o.driverId && DISPATCHABLE.includes(t.status) && !(!o.driverMode && t.picked_up_at))
    .map(({ o, t }) => toDriverOrder(o, t, me))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const mineRows = rows.filter(({ o }) => o.driverId === me);
  const active = mineRows
    .filter(({ t }) => [...DISPATCHABLE, "picked_up"].includes(t.status))
    .map(({ o, t }) => toDriverOrder(o, t, me));
  const today = mineRows
    .filter(({ t }) => ["delivered", "cancelled", "rejected"].includes(t.status))
    .filter(({ t }) => new Date(t.delivered_at ?? t.cancelled_at ?? t.created_at) >= startOfDay)
    .map(({ o, t }) => toDriverOrder(o, t, me))
    .sort((a, b) => (b.delivered_at ?? "").localeCompare(a.delivered_at ?? ""));
  return { online: demoDriverOnline(me), available, active, today, dispatchTimeout: DEMO_DISPATCH_TIMEOUT };
}

export function demoDriverEarnings(me: string, from: Date, to: Date): DriverEarnings {
  const done = Object.values(load())
    .filter((o) => o.driverId === me)
    .map((o) => resolve(o))
    .filter((t) => t.status === "delivered" && t.delivered_at && new Date(t.delivered_at) >= from && new Date(t.delivered_at) < to);
  const CASH = ["efectivo_cop", "efectivo_usd", "efectivo_bs"];
  const byDay = new Map<string, { deliveries: number; earned: number }>();
  for (const t of done) {
    const day = new Date(t.delivered_at!).toLocaleDateString("en-CA");
    const d = byDay.get(day) ?? { deliveries: 0, earned: 0 };
    d.deliveries++;
    d.earned += t.delivery_fee;
    byDay.set(day, d);
  }
  return {
    deliveries: done.length,
    earned: done.reduce((s, t) => s + t.delivery_fee, 0),
    cash_to_remit: done.filter((t) => CASH.includes(t.payment_method)).reduce((s, t) => s + t.total - t.delivery_fee, 0),
    by_day: [...byDay].sort(([a], [b]) => a.localeCompare(b)).map(([day, v]) => ({ day, ...v })),
  };
}

/** Misma regla que accept_order_as_driver: solo si sigue sin repartidor y en estado despachable */
export function demoDriverAccept(id: string, me: string) {
  return withLock(() => {
    const all = load();
    const o = findById(all, id);
    const t = resolve(o);
    if (o.driverId || !DISPATCHABLE.includes(t.status) || (!o.driverMode && t.picked_up_at)) {
      fail("DAM_ORDER_TAKEN", "Este pedido ya fue tomado");
    }
    freeze(o);
    o.driverMode = true;
    o.driverId = me;
    o.driverAssignedAt = new Date().toISOString();
    demoDriverSet(me, true);
    save(all);
  });
}

export function demoDriverRelease(id: string, me: string, reason: string) {
  return withLock(() => {
    const all = load();
    const o = findById(all, id);
    if (!reason.trim()) fail("DAM_REASON_REQUIRED", "Indica el motivo");
    if (o.driverId !== me || !DISPATCHABLE.includes(resolve(o).status)) {
      fail("DAM_INVALID_TRANSITION", "Solo puedes devolver un pedido tuyo que aún no hayas recogido");
    }
    o.driverId = null;
    o.driverAssignedAt = null;
    save(all);
  });
}

/** Mismas transiciones que set_order_status para el repartidor asignado */
export function demoDriverSetStatus(id: string, me: string, status: "picked_up" | "delivered") {
  return withLock(() => {
    const all = load();
    const o = findById(all, id);
    if (o.driverId !== me) fail("DAM_FORBIDDEN", "No tienes permiso sobre este pedido");
    const current = resolve(o).status;
    const ok = status === "picked_up" ? DISPATCHABLE.includes(current) : current === "picked_up";
    if (!ok) fail("DAM_INVALID_TRANSITION", `No se puede pasar de ${current} a ${status}`);
    freeze(o);
    o.base.status = status;
    o.base[status === "picked_up" ? "picked_up_at" : "delivered_at"] = new Date().toISOString();
    save(all);
  });
}

export async function demoDriverPhoto(id: string, me: string, file: File) {
  const photo = await shrinkProof(file);
  await withLock(() => {
    const all = load();
    const o = findById(all, id);
    if (o.driverId !== me) fail("DAM_FORBIDDEN", "No puedes modificar este pedido");
    o.photo = photo;
    try {
      save(all);
    } catch {
      fail("DAM_STORAGE_FULL", "No hay espacio para guardar la foto en este navegador");
    }
  });
}
