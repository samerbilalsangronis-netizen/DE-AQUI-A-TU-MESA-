"use client";
import { Download, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { formatPrice, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { downloadText, ordersCsv, timeVE } from "@/lib/reports/csv";
import { addDays, cashClose, dayKey, isDelivered, isLost, monthStart, summarize, todayKey } from "@/lib/reports/metrics";
import { cn } from "@/lib/utils";
import { Card, Kpi, pct, Pills, plural } from "./Kpi";
import { useReportOrders } from "./useReportOrders";

type Preset = "today" | "yesterday" | "7" | "month" | "custom";
const LONG = new Intl.DateTimeFormat("es-VE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtDay = (k: string) => LONG.format(new Date(`${k}T12:00:00Z`));

/**
 * Reportes: pedidos de un rango de fechas, cierre de caja y exportación (CSV y PDF).
 * businessId null = todos los negocios (admin).
 */
export function ReportsView({ businessId, title, fileTag }: { businessId: string | null; title: string; fileTag: string }) {
  const today = todayKey();
  const [preset, setPreset] = useState<Preset>("today");
  const [range, setRange] = useState({ from: today, to: today });
  const [status, setStatus] = useState<"all" | "delivered" | "lost">("all");
  const choose = (p: Preset) => {
    setPreset(p);
    if (p === "today") setRange({ from: today, to: today });
    if (p === "yesterday") setRange({ from: addDays(today, -1), to: addDays(today, -1) });
    if (p === "7") setRange({ from: addDays(today, -6), to: today });
    if (p === "month") setRange({ from: monthStart(today), to: today });
  };
  const { data: orders = [], isPending, isError, refetch } = useReportOrders(businessId, range.from, range.to);
  const sum = useMemo(() => summarize(orders, range.from, range.to), [orders, range]);
  const close = useMemo(() => cashClose(orders), [orders]);
  const shown = orders.filter((o) => (status === "delivered" ? isDelivered(o) : status === "lost" ? isLost(o) : true)).reverse();
  const label = range.from === range.to ? fmtDay(range.from) : `${fmtDay(range.from)} – ${fmtDay(range.to)}`;
  const all = businessId == null;

  return (
    <div className="print-sheet space-y-5">
      {/* encabezado que solo sale en el PDF / impresión */}
      <div className="hidden print:block">
        <p className="text-xl font-extrabold">{title}</p>
        <p>Reporte · {label}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Pills
          value={preset}
          onChange={choose}
          options={[
            { value: "today", label: "Hoy" },
            { value: "yesterday", label: "Ayer" },
            { value: "7", label: "7 días" },
            { value: "month", label: "Este mes" },
          ]}
        />
        <div className="flex items-center gap-2 text-sm">
          <input
            type="date"
            aria-label="Desde"
            value={range.from}
            max={range.to}
            onChange={(e) => e.target.value && (setPreset("custom"), setRange((r) => ({ ...r, from: e.target.value })))}
            className="rounded-xl border border-line bg-ink-2 px-3 py-2 [color-scheme:dark]"
          />
          <span className="text-muted">a</span>
          <input
            type="date"
            aria-label="Hasta"
            value={range.to}
            min={range.from}
            max={today}
            onChange={(e) => e.target.value && (setPreset("custom"), setRange((r) => ({ ...r, to: e.target.value })))}
            className="rounded-xl border border-line bg-ink-2 px-3 py-2 [color-scheme:dark]"
          />
        </div>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            disabled={!orders.length}
            onClick={() => downloadText(`reporte-${fileTag}-${range.from}_${range.to}.csv`, ordersCsv(orders, { withBusiness: all }))}
            className="pressable inline-flex items-center gap-2 rounded-full bg-cream/5 px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            <Download className="h-4 w-4" /> CSV (Excel)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="pressable inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-bold text-on-brand"
          >
            <Printer className="h-4 w-4" /> PDF / Imprimir
          </button>
        </div>
      </div>

      {isError ? (
        <p className="rounded-xl bg-danger/10 p-4 text-sm">
          No se pudo cargar el reporte.{" "}
          <button className="font-bold underline" onClick={() => refetch()}>
            Reintentar
          </button>
        </p>
      ) : (
        <>
          <p className="text-sm text-muted print:hidden">{isPending ? "Cargando…" : label}</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
            <Kpi label="Ventas" value={formatPrice(sum.sales)} hint="Entregados, sin delivery" />
            <Kpi label="Pedidos entregados" value={String(sum.delivered)} hint={`de ${sum.orders} recibidos`} />
            <Kpi label="Ticket promedio" value={formatPrice(sum.avgTicket)} />
            <Kpi label="Rechazados o cancelados" value={String(sum.lost)} hint={pct(sum.lostRate)} tone={sum.lostRate > 0.1 ? "warn" : undefined} />
          </div>

          <Card title="Cierre de caja" subtitle="Lo cobrado en pedidos entregados, por forma de pago">
            {close.methods.length ? (
              <div className="grid gap-5 md:grid-cols-2">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted">
                      <th className="pb-2 font-semibold">Forma de pago</th>
                      <th className="pb-2 text-right font-semibold">Pedidos</th>
                      <th className="pb-2 text-right font-semibold">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {close.methods.map((m) => (
                      <tr key={m.method} className="border-t border-line">
                        <td className="py-2">
                          {PAYMENT_METHOD_LABEL[m.method]}
                          {m.unverified > 0 && <span className="ml-2 text-xs font-bold text-warning">{m.unverified} sin verificar</span>}
                        </td>
                        <td className="py-2 text-right tabular-nums">{m.orders}</td>
                        <td className="py-2 text-right font-bold tabular-nums">{formatPrice(m.sales)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-line">
                      <td className="py-2 font-extrabold">Total</td>
                      <td className="py-2 text-right font-bold tabular-nums">{close.delivered}</td>
                      <td className="py-2 text-right font-extrabold tabular-nums">{formatPrice(close.sales)}</td>
                    </tr>
                  </tbody>
                </table>
                <div>
                  <p className="text-xs font-semibold text-muted">Efectivo que cobró cada repartidor (debe entregarlo al negocio)</p>
                  {close.cashFromDrivers.length ? (
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {close.cashFromDrivers.map((d) => (
                        <li key={d.driver} className="flex justify-between gap-3 border-b border-line pb-1.5">
                          <span>
                            {d.driver} <span className="text-muted">· {plural(d.orders, "pedido")}</span>
                          </span>
                          <b className="tabular-nums">{formatPrice(d.amount)}</b>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted">No hubo pagos en efectivo.</p>
                  )}
                  <p className="mt-3 text-xs text-muted">
                    El delivery lo cobra el repartidor aparte: no entra en estos montos. Todo en pesos, como en el menú.
                  </p>
                </div>
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-muted">Sin pedidos entregados en este periodo.</p>
            )}
          </Card>

          <section className="rounded-[var(--radius-card)] bg-ink-2 p-4 md:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold">Pedidos ({shown.length})</h2>
              <div className="print:hidden">
                <Pills
                  value={status}
                  onChange={setStatus}
                  options={[
                    { value: "all", label: "Todos" },
                    { value: "delivered", label: "Entregados" },
                    { value: "lost", label: "Rechazados/cancelados" },
                  ]}
                />
              </div>
            </div>
            {shown.length ? (
              <div className="-mx-4 overflow-x-auto px-4 md:-mx-5 md:px-5">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted">
                      {all && <th className="pb-2 pr-3 font-semibold">Negocio</th>}
                      <th className="pb-2 pr-3 font-semibold">Pedido</th>
                      <th className="pb-2 pr-3 font-semibold">Fecha</th>
                      <th className="pb-2 pr-3 font-semibold">Cliente</th>
                      <th className="pb-2 pr-3 font-semibold">Estado</th>
                      <th className="pb-2 pr-3 font-semibold">Pago</th>
                      <th className="pb-2 pr-3 text-right font-semibold">Subtotal</th>
                      <th className="pb-2 pr-3 text-right font-semibold">Delivery</th>
                      <th className="pb-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((o) => (
                      <tr key={o.id} className="border-t border-line align-top">
                        {all && <td className="py-2 pr-3">{o.business_name}</td>}
                        <td className="py-2 pr-3 font-bold">
                          {o.code}
                          <p className="max-w-56 truncate text-xs font-normal text-muted">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 tabular-nums">
                          {dayKey(o.created_at).slice(5).split("-").reverse().join("/")} {timeVE(o.created_at)}
                        </td>
                        <td className="py-2 pr-3">
                          {o.customer_name}
                          <p className="text-xs text-muted">{o.zone_name}</p>
                        </td>
                        <td className={cn("py-2 pr-3", isLost(o) && "text-danger")}>
                          {ORDER_STATUS_LABEL[o.status]}
                          {o.cancel_reason && <p className="max-w-40 truncate text-xs text-muted">{o.cancel_reason}</p>}
                        </td>
                        <td className="py-2 pr-3">{PAYMENT_METHOD_LABEL[o.payment_method]}</td>
                        <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(o.subtotal)}</td>
                        <td className="py-2 pr-3 text-right tabular-nums text-muted">{formatPrice(o.delivery_fee)}</td>
                        <td className="py-2 text-right font-bold tabular-nums">{formatPrice(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted">{isPending ? "Cargando…" : "No hay pedidos en este periodo."}</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
