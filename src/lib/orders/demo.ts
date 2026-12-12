/**
 * Modo demo (sin Supabase): el pedido se guarda en este teléfono y su estado avanza
 * solo, para poder probar el flujo completo en la vista previa.
 * Recibido → Aceptado (15 s) → En preparación (30 s) → Listo (1 min 30 s)
 *   → En camino (2 min) → Entregado (3 min).
 */
import { SEED_DRIVERS } from "@/config/businesses.seed";
import type { OrderStatus } from "@/types/domain";
import type { CheckoutInput, DemoContext, OrderTracking, PlacedOrder } from "./types";
import { PROOF_METHODS } from "./types";

const KEY = "dam-demo-orders";
const SCHEDULE: [OrderStatus, keyof OrderTracking, number][] = [
  ["accepted", "accepted_at", 15],
  ["preparing", "preparing_at", 30],
  ["ready_for_pickup", "ready_at", 90],
  ["picked_up", "picked_up_at", 120],
  ["delivered", "delivered_at", 180],
];

interface DemoOrder {
  token: string;
  base: OrderTracking;
  review?: { business: number; driver?: number; comment?: string };
}

function load(): Record<string, DemoOrder> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
const save = (all: Record<string, DemoOrder>) => localStorage.setItem(KEY, JSON.stringify(all));

/** Mismas validaciones que place_order, con los mismos códigos de error */
export function demoPlaceOrder(input: CheckoutInput, ctx: DemoContext): PlacedOrder {
  const fail = (code: string, msg: string) => {
    throw new Error(`${code}: ${msg}`);
  };
  if (!ctx.isOpen) fail("DAM_BUSINESS_CLOSED", `${ctx.business.name} está cerrado en este momento`);
  if (!input.items.length) fail("DAM_EMPTY_CART", "Tu carrito está vacío");
  if (PROOF_METHODS.includes(input.payment.method) && !input.payment.proof) {
    fail("DAM_PROOF_REQUIRED", "Adjunta la captura del comprobante de pago");
  }
  const subtotal = ctx.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  if (subtotal < ctx.minOrder) fail("DAM_MIN_ORDER", `El pedido mínimo en ${ctx.business.name} es de $${ctx.minOrder}`);

  const all = load();
  const code = `DAM-${String(1000 + Object.keys(all).length + Math.floor(Math.random() * 9000)).slice(-4)}`;
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const now = new Date().toISOString();
  all[code] = {
    token,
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
  };
  save(all);
  return { id, code, tracking_token: token, subtotal, delivery_fee: ctx.zone.delivery_fee, total: subtotal + ctx.zone.delivery_fee };
}

export function demoTracking(code: string, token: string | null): OrderTracking | null {
  const o = load()[code.toUpperCase()];
  if (!o || (token && token !== o.token)) return null;
  const t = { ...o.base, reviewed: !!o.review };
  const elapsed = (Date.now() - new Date(t.created_at).getTime()) / 1000;
  for (const [status, at, sec] of SCHEDULE) {
    if (elapsed < sec) break;
    t.status = status;
    (t as unknown as Record<string, unknown>)[at] = new Date(new Date(t.created_at).getTime() + sec * 1000).toISOString();
  }
  if (t.accepted_at) t.prep_eta_minutes = 15;
  if (t.picked_up_at) {
    const d = SEED_DRIVERS[0];
    t.driver = { name: d.fullName, phone: d.phone, vehicle: d.vehicle };
  }
  return t;
}

export function demoSubmitReview(code: string, token: string, business: number, driver?: number, comment?: string) {
  const all = load();
  const o = all[code.toUpperCase()];
  if (!o || o.token !== token) throw new Error("DAM_ORDER_NOT_FOUND: El pedido no existe");
  if (demoTracking(code, token)?.status !== "delivered") {
    throw new Error("DAM_NOT_DELIVERED: Podrás calificar cuando recibas tu pedido");
  }
  if (o.review) throw new Error("DAM_ALREADY_REVIEWED: Ya calificaste este pedido");
  o.review = { business, driver, comment };
  save(all);
}
