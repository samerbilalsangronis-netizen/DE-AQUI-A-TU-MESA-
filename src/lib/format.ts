import type { OrderStatus, PaymentMethod } from "@/types/domain";

const decimal = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 12.5 → "$12,50" (formato venezolano: coma decimal). No usamos style:"currency"
 *  porque según el ICU del dispositivo sale "USD 12,50" o "US$12,50". */
export function formatUSD(amount: number): string {
  return (amount < 0 ? "-$" : "$") + decimal.format(Math.abs(amount));
}

/** Monto en bolívares según la tasa configurada por el admin */
export function formatBs(amountUsd: number, rate: number): string | null {
  if (!rate || rate <= 0) return null;
  return (
    "Bs. " +
    new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountUsd * rate)
  );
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
