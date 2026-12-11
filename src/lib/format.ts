import type { OrderStatus, PaymentMethod } from "@/types/domain";

/**
 * Moneda de la plataforma: pesos colombianos (COP), la que usan los menús de
 * La Grita (zona de frontera). Sin decimales y con punto de miles: 40000 → "$40.000".
 * No usamos style:"currency" porque según el dispositivo sale "COP 40.000" o "$ 40.000,00".
 */
export const CURRENCY = "COP";
const cop = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0, useGrouping: true });

export function formatPrice(amount: number): string {
  const n = Math.round(Math.abs(amount));
  // es-CO no agrupa números de 4 cifras en algunos motores: forzamos el punto de miles
  const s = cop.format(n).replace(/\s/g, "");
  const grouped = /^\d{4}$/.test(s) ? s.replace(/^(\d)(\d{3})$/, "$1.$2") : s;
  return (amount < 0 ? "-$" : "$") + grouped;
}

/** Equivalente en otra moneda (tasas de app_settings.exchange_rates: COP por unidad) */
export function formatEquivalent(amountCop: number, copPerUnit: number | undefined, unit: "USD" | "Bs"): string | null {
  if (!copPerUnit || copPerUnit <= 0) return null;
  const v = amountCop / copPerUnit;
  const s = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  return unit === "USD" ? `≈ US$${s}` : `≈ Bs. ${s}`;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Recibido",
  accepted: "Aceptado",
  preparing: "En preparación",
  ready_for_pickup: "Listo para retirar",
  picked_up: "En camino",
  delivered: "Entregado",
  rejected: "Rechazado",
  cancelled: "Cancelado",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  efectivo_cop: "Efectivo (pesos)",
  pago_movil: "Pago móvil",
  zelle: "Zelle",
  binance: "Binance Pay",
  efectivo_usd: "Efectivo (USD)",
  efectivo_bs: "Efectivo (Bs)",
};

/** Teléfono venezolano → formato wa.me (584141234567) */
export function toWhatsAppNumber(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "58" + digits.slice(1);
  if (!digits.startsWith("58")) digits = "58" + digits;
  return digits;
}
