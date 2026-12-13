import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { dayKey, TZ } from "./metrics";
import type { ReportOrder } from "./types";

const timeFmt = new Intl.DateTimeFormat("es-VE", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const timeVE = (iso: string | null) => (iso ? timeFmt.format(new Date(iso)) : "");

const cell = (v: string | number | null | undefined) => {
  const s = v == null ? "" : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV con ";" y BOM: Excel en español lo abre en columnas y con tildes bien. */
export function ordersCsv(orders: ReportOrder[], opts?: { withBusiness?: boolean }): string {
  const head = [
    ...(opts?.withBusiness ? ["Negocio"] : []),
    "Código", "Fecha", "Hora", "Cliente", "Teléfono", "Zona", "Estado", "Forma de pago", "Pago verificado",
    "Productos", "Subtotal", "Delivery", "Total", "Repartidor", "Motivo",
  ];
  const rows = orders.map((o) => [
    ...(opts?.withBusiness ? [o.business_name] : []),
    o.code,
    dayKey(o.created_at),
    timeVE(o.created_at),
    o.customer_name,
    o.customer_phone,
    o.zone_name ?? "",
    ORDER_STATUS_LABEL[o.status],
    PAYMENT_METHOD_LABEL[o.payment_method],
    o.payment_verified ? "Sí" : "No",
    o.items.map((i) => `${i.quantity}x ${i.name}`).join(", "),
    Math.round(o.subtotal),
    Math.round(o.delivery_fee),
    Math.round(o.total),
    o.driver?.name ?? "",
    o.cancel_reason ?? "",
  ]);
  return "﻿" + [head, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

export function downloadText(name: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
