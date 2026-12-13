/**
 * Cálculo de métricas a partir de los pedidos (mismo código para negocio, admin y demo).
 * Fechas y horas en hora de Venezuela (America/Caracas), sin importar el dispositivo.
 * "Ventas" = subtotal de los pedidos ENTREGADOS (el delivery es del repartidor).
 */
import type { PaymentMethod } from "@/types/domain";
import type { ReportOrder } from "./types";

export const TZ = "America/Caracas";
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const hourFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" });

/** "2026-12-13" en hora de Venezuela */
export const dayKey = (d: Date | string) => dayFmt.format(typeof d === "string" ? new Date(d) : d);
export const hourOf = (iso: string) => Number(hourFmt.format(new Date(iso))) % 24;

/** Inicio del día (hora de Venezuela, UTC-4 fijo) de una fecha "YYYY-MM-DD" */
export const startOfDayVE = (key: string) => new Date(`${key}T00:00:00-04:00`);
export const addDays = (key: string, n: number) => {
  const d = startOfDayVE(key);
  d.setUTCDate(d.getUTCDate() + n);
  return dayKey(d);
};
export const todayKey = () => dayKey(new Date());
/** Lunes de la semana de `key` */
export const weekStart = (key: string) => {
  const dow = (startOfDayVE(key).getUTCDay() + 6) % 7; // 0 = lunes (a las 04:00 UTC sigue siendo el mismo día)
  return addDays(key, -dow);
};
export const monthStart = (key: string) => `${key.slice(0, 7)}-01`;

/** Lista de días [from, to] inclusive */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 400; d = addDays(d, 1)) out.push(d);
  return out;
}

const mins = (a: string | null, b: string | null) => (a && b ? (new Date(b).getTime() - new Date(a).getTime()) / 60000 : null);
const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x != null && x >= 0 && x < 600);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};

export const isDelivered = (o: ReportOrder) => o.status === "delivered";
export const isLost = (o: ReportOrder) => o.status === "rejected" || o.status === "cancelled";

export interface Summary {
  orders: number;
  delivered: number;
  sales: number;
  deliveryFees: number;
  avgTicket: number;
  avgPrep: number | null;
  avgDelivery: number | null;
  lost: number;
  lostRate: number;
  byDay: { day: string; sales: number; orders: number }[];
  byHour: { hour: number; orders: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  payments: { method: PaymentMethod; orders: number; sales: number }[];
}

export function summarize(orders: ReportOrder[], from: string, to: string): Summary {
  const done = orders.filter(isDelivered);
  const sales = done.reduce((s, o) => s + o.subtotal, 0);
  const lost = orders.filter(isLost).length;

  const byDayMap = new Map(daysBetween(from, to).map((d) => [d, { day: d, sales: 0, orders: 0 }]));
  for (const o of done) {
    const d = byDayMap.get(dayKey(o.created_at));
    if (d) {
      d.sales += o.subtotal;
      d.orders++;
    }
  }
  const byHour = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0 }));
  for (const o of orders) byHour[hourOf(o.created_at)].orders++;

  const prod = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const o of done)
    for (const i of o.items) {
      const p = prod.get(i.name) ?? { name: i.name, quantity: 0, revenue: 0 };
      p.quantity += i.quantity;
      p.revenue += i.quantity * i.unit_price;
      prod.set(i.name, p);
    }
  const pay = new Map<PaymentMethod, { method: PaymentMethod; orders: number; sales: number }>();
  for (const o of done) {
    const p = pay.get(o.payment_method) ?? { method: o.payment_method, orders: 0, sales: 0 };
    p.orders++;
    p.sales += o.subtotal;
    pay.set(o.payment_method, p);
  }

  return {
    orders: orders.length,
    delivered: done.length,
    sales,
    deliveryFees: done.reduce((s, o) => s + o.delivery_fee, 0),
    avgTicket: done.length ? sales / done.length : 0,
    avgPrep: avg(orders.map((o) => mins(o.accepted_at, o.ready_at))),
    avgDelivery: avg(done.map((o) => mins(o.created_at, o.delivered_at))),
    lost,
    lostRate: orders.length ? lost / orders.length : 0,
    byDay: [...byDayMap.values()],
    byHour,
    topProducts: [...prod.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue),
    payments: [...pay.values()].sort((a, b) => b.sales - a.sales),
  };
}

export const CASH_METHODS: PaymentMethod[] = ["efectivo_cop", "efectivo_usd", "efectivo_bs"];

export interface CashClose {
  delivered: number;
  sales: number;
  /** Por método: lo cobrado (subtotal) y cuántos */
  methods: { method: PaymentMethod; orders: number; sales: number; unverified: number }[];
  /** Efectivo que cobraron los repartidores y deben entregar al negocio */
  cashFromDrivers: { driver: string; orders: number; amount: number }[];
  lost: number;
}

/** Cierre de caja: pedidos entregados del rango, separados por forma de pago */
export function cashClose(orders: ReportOrder[]): CashClose {
  const done = orders.filter(isDelivered);
  const m = new Map<PaymentMethod, CashClose["methods"][number]>();
  const drivers = new Map<string, CashClose["cashFromDrivers"][number]>();
  for (const o of done) {
    const x = m.get(o.payment_method) ?? { method: o.payment_method, orders: 0, sales: 0, unverified: 0 };
    x.orders++;
    x.sales += o.subtotal;
    if (!CASH_METHODS.includes(o.payment_method) && !o.payment_verified) x.unverified++;
    m.set(o.payment_method, x);
    if (CASH_METHODS.includes(o.payment_method)) {
      const name = o.driver?.name ?? "Sin repartidor";
      const d = drivers.get(name) ?? { driver: name, orders: 0, amount: 0 };
      d.orders++;
      d.amount += o.subtotal;
      drivers.set(name, d);
    }
  }
  return {
    delivered: done.length,
    sales: done.reduce((s, o) => s + o.subtotal, 0),
    methods: [...m.values()].sort((a, b) => b.sales - a.sales),
    cashFromDrivers: [...drivers.values()].sort((a, b) => b.amount - a.amount),
    lost: orders.filter(isLost).length,
  };
}
