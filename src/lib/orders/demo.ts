/**
 * Modo demo (sin Supabase): los pedidos se guardan en este navegador (localStorage)
 * con las mismas validaciones y códigos de error que las RPC de la base de datos.
 *
 * - Si el panel de cocina de ese negocio está abierto (en otra pestaña), el pedido
 *   espera a que la cocina lo acepte, como en la vida real.
 * - Si no, avanza solo: Aceptado (15 s) → En preparación (30 s) → Listo (1:30)
 *   → En camino (2:00) → Entregado (3:00).
 * - El repartidor (Fase 4) se simula: retira 30 s después de "Listo" y entrega 1 min después.
 */
import { SEED_DRIVERS } from "@/config/businesses.seed";
import type { KitchenOrder } from "@/lib/kitchen/types";
import type { OrderStatus } from "@/types/domain";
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
  base: OrderTracking;
  extra: {
    customer_phone: string;
    address_reference: string | null;
    proof: string | null;
    cash_change_for: number | null;
    notes: string | null;
  };
  review?: { business: number; driver?: number; comment?: string };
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

/** Estado actual de un pedido demo (aplica el avance automático y el repartidor simulado) */
function resolve(o: DemoOrder): OrderTracking {
  const t: OrderTracking = { ...o.base, reviewed: !!o.review };
  const now = Date.now();
  if (!o.manual) {
    const elapsed = (now - new Date(t.created_at).getTime()) / 1000;
    for (const [status, key, sec] of AUTO) {
      if (elapsed < sec) break;
      t.status = status;
      (t as unknown as Record<string, unknown>)[key] = at(t.created_at, sec);
    }
    if (t.accepted_at) t.prep_eta_minutes ??= 15;
  } else if (t.ready_at && (t.status === "ready_for_pickup" || t.status === "picked_up")) {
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
  if (t.picked_up_at) {
    const d = SEED_DRIVERS[0];
    t.driver = { name: d.fullName, phone: d.phone, vehicle: d.vehicle };
  }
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

export function demoKitchenList(businessId: string): KitchenOrder[] {
  const since = Date.now() - 12 * 3600 * 1000;
  return Object.values(load())
    .filter((o) => o.businessId === businessId)
    .map((o) => ({ o, t: resolve(o) }))
    .filter(({ t }) => new Date(t.created_at).getTime() > since || !["delivered", "rejected", "cancelled"].includes(t.status))
    .map(({ o, t }) => ({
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
    }));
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
    o.base = { ...resolve(o), reviewed: o.base.reviewed };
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
