"use client";
import { AlertTriangle, Bike, Clock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ColumnChart } from "@/components/charts/ColumnChart";
import { Card, Kpi, minutes, pct, Pills, plural } from "@/components/reports/Kpi";
import { DemoSamples } from "@/components/reports/DemoSamples";
import { useReportOrders } from "@/components/reports/useReportOrders";
import type { AdminDirectory } from "@/lib/admin-types";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import type { DemoSampleBusiness } from "@/lib/orders/demo";
import { addDays, CASH_METHODS, dayKey, isDelivered, isLost, monthStart, summarize, todayKey, weekStart } from "@/lib/reports/metrics";
import type { ReportOrder } from "@/lib/reports/types";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/domain";

type Range = "7" | "30" | "month";
const ACTIVE: OrderStatus[] = ["pending", "accepted", "preparing", "ready_for_pickup", "picked_up"];
const SHORT_DAY = new Intl.DateTimeFormat("es-VE", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG_DAY = new Intl.DateTimeFormat("es-VE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const dayDate = (k: string) => new Date(`${k}T12:00:00Z`);
const since = (iso: string | null, now: number) => (iso ? (now - new Date(iso).getTime()) / 60000 : 0);

/** Por qué un pedido está atascado (null si va bien) */
function stuckReason(o: ReportOrder, now: number, s: AdminDirectory["settings"]): string | null {
  if (o.status === "pending" && since(o.created_at, now) > 5) return "El negocio no lo ha aceptado";
  const dispatchFrom = s.dispatch_on === "accepted" ? o.accepted_at : o.ready_at;
  const dispatchable: OrderStatus[] = s.dispatch_on === "accepted" ? ["accepted", "preparing", "ready_for_pickup"] : ["ready_for_pickup"];
  if (!o.driver && dispatchable.includes(o.status) && since(dispatchFrom, now) > s.dispatch_timeout_minutes) return "Ningún repartidor lo ha tomado";
  if (o.status === "ready_for_pickup" && since(o.ready_at, now) > 15) return "Listo hace rato, sin retirar";
  if (o.status === "picked_up" && since(o.picked_up_at, now) > 45) return "En camino hace más de 45 min";
  return null;
}

/** Resumen del admin: pedidos en vivo (con atascados primero), totales, comisiones y repartidores */
export function AdminOverview({
  directory,
  demoSample,
}: {
  directory: AdminDirectory;
  demoSample?: { businesses: DemoSampleBusiness[]; zones: { name: string; delivery_fee: number; eta_minutes: number }[] };
}) {
  const [range, setRange] = useState<Range>("7");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(t);
  }, []);
  const today = todayKey();
  const loadFrom = [monthStart(today), addDays(today, -29)].sort()[0];
  const { data: orders = [], isError, refetch, dataUpdatedAt } = useReportOrders(null, loadFrom, today, { live: true });
  const bizById = useMemo(() => new Map(directory.businesses.map((b) => [b.id, b])), [directory.businesses]);

  const live = useMemo(
    () =>
      orders
        .filter((o) => ACTIVE.includes(o.status))
        .map((o) => ({ o, stuck: stuckReason(o, now, directory.settings) }))
        .sort((a, b) => Number(!!b.stuck) - Number(!!a.stuck) || a.o.created_at.localeCompare(b.o.created_at)),
    [orders, now, directory.settings],
  );
  const stuck = live.filter((x) => x.stuck).length;
  const activeDrivers = directory.drivers.filter((d) => d.is_active);
  const online = activeDrivers.filter((d) => d.is_online).length;

  const view = useMemo(() => {
    const from = range === "7" ? addDays(today, -6) : range === "30" ? addDays(today, -29) : monthStart(today);
    const inRange = orders.filter((o) => dayKey(o.created_at) >= from);
    const commissionOf = (list: ReportOrder[]) =>
      list.filter(isDelivered).reduce((s, o) => s + (o.subtotal * (bizById.get(o.business_id)?.commission_percent ?? 0)) / 100, 0);
    const block = (k: string) => {
      const l = orders.filter((o) => dayKey(o.created_at) >= k);
      return { sum: summarize(l, k, today), commission: commissionOf(l) };
    };

    const perBusiness = directory.businesses
      .map((b) => {
        const s = summarize(
          inRange.filter((o) => o.business_id === b.id),
          from,
          today,
        );
        const commission = (s.sales * b.commission_percent) / 100;
        return { b, s, commission, due: commission + (range === "month" ? b.monthly_fee : 0) };
      })
      .filter((x) => x.s.orders > 0 || x.b.is_active)
      .sort((a, c) => c.s.sales - a.s.sales);

    const drivers = new Map<string, { name: string; deliveries: number; earned: number; cash: number; times: number[] }>();
    for (const o of inRange.filter(isDelivered)) {
      if (!o.driver_id && !o.driver) continue;
      const key = o.driver_id ?? o.driver?.name ?? "?";
      const d = drivers.get(key) ?? { name: o.driver?.name ?? "Repartidor", deliveries: 0, earned: 0, cash: 0, times: [] };
      d.deliveries++;
      d.earned += o.driver_earning ?? (o.delivery_fee * directory.settings.driver_fee_percent) / 100;
      if (CASH_METHODS.includes(o.payment_method)) d.cash += o.subtotal;
      if (o.picked_up_at && o.delivered_at) d.times.push((new Date(o.delivered_at).getTime() - new Date(o.picked_up_at).getTime()) / 60000);
      drivers.set(key, d);
    }
    const sum = summarize(inRange, from, today);
    const driverPay = [...drivers.values()].reduce((s, d) => s + d.earned, 0);
    return {
      sum,
      commission: commissionOf(inRange),
      deliveryMargin: sum.deliveryFees - driverPay,
      perBusiness,
      perDriver: [...drivers.values()].sort((a, c) => c.deliveries - a.deliveries),
      today: block(today),
      week: block(weekStart(today)),
      month: block(monthStart(today)),
    };
  }, [orders, range, today, directory, bizById]);

  return (
    <div className="space-y-6">
      {demoSample && <DemoSamples businesses={demoSample.businesses} zones={demoSample.zones} />}
      {isError && (
        <p className="rounded-xl bg-danger/10 p-4 text-sm">
          No se pudieron cargar los pedidos.{" "}
          <button className="font-bold underline" onClick={() => refetch()}>
            Reintentar
          </button>
        </p>
      )}

      {/* ---------------- En vivo ---------------- */}
      <section className="rounded-[var(--radius-card)] bg-ink-2 p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-2 flex items-center gap-2 font-extrabold">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
            </span>
            En vivo
          </h2>
          <span className="rounded-full bg-cream/5 px-3 py-1 text-xs font-semibold">{plural(live.length, "pedido")} en curso</span>
          {stuck > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-danger/15 px-3 py-1 text-xs font-bold text-danger">
              <AlertTriangle className="h-3.5 w-3.5" /> {plural(stuck, "atascado")}
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-cream/5 px-3 py-1 text-xs font-semibold">
            <Bike className="h-3.5 w-3.5" /> {online} de {activeDrivers.length} repartidores disponibles
          </span>
          {dataUpdatedAt > 0 && (
            <span className="ml-auto text-xs text-muted">
              Actualizado {new Date(dataUpdatedAt).toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>
        {live.length ? (
          <ul className="mt-4 divide-y divide-line">
            {live.map(({ o, stuck: why }) => (
              <li key={o.id} className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm", why && "-mx-2 rounded-lg bg-danger/10 px-2")}>
                <span className="w-24 font-bold">{o.code}</span>
                <span className="min-w-32 flex-1">
                  {o.business_name}
                  <span className="text-muted"> → {o.zone_name ?? "—"}</span>
                </span>
                <span className="w-36">{ORDER_STATUS_LABEL[o.status]}</span>
                <span className="w-32 truncate text-muted">{o.driver?.name ?? "Sin repartidor"}</span>
                <span className="inline-flex w-20 items-center gap-1 tabular-nums text-muted">
                  <Clock className="h-3.5 w-3.5" /> {Math.round(since(o.created_at, now))} min
                </span>
                <span className="font-bold tabular-nums">{formatPrice(o.total)}</span>
                {why && <span className="w-full text-xs font-bold text-danger sm:w-auto">⚠ {why}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted">No hay pedidos en curso.</p>
        )}
      </section>

      {/* ---------------- Totales ---------------- */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ventas de hoy" value={formatPrice(view.today.sum.sales)} hint={`${plural(view.today.sum.delivered, "pedido")} · comisión ${formatPrice(view.today.commission)}`} />
        <Kpi label="Esta semana" value={formatPrice(view.week.sum.sales)} hint={`${plural(view.week.sum.delivered, "pedido")} · comisión ${formatPrice(view.week.commission)}`} />
        <Kpi label="Este mes" value={formatPrice(view.month.sum.sales)} hint={`${plural(view.month.sum.delivered, "pedido")} · comisión ${formatPrice(view.month.commission)}`} />
        <Kpi
          label="Negocios activos"
          value={String(directory.businesses.filter((b) => b.is_active).length)}
          hint={`${directory.businesses.filter((b) => b.is_active && b.is_open).length} abiertos ahora`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Detalle</h2>
        <Pills
          value={range}
          onChange={setRange}
          options={[
            { value: "7", label: "7 días" },
            { value: "30", label: "30 días" },
            { value: "month", label: "Este mes" },
          ]}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Pedidos" value={String(view.sum.orders)} hint={`${view.sum.delivered} entregados`} />
        <Kpi label="Comisiones" value={formatPrice(view.commission)} hint={range === "month" ? "Sin contar mensualidades" : "Del periodo"} />
        <Kpi label="Entrega promedio" value={minutes(view.sum.avgDelivery)} hint="Del pedido a la puerta" />
        <Kpi
          label="Rechazados o cancelados"
          value={pct(view.sum.lostRate)}
          hint={`${view.sum.lost} de ${view.sum.orders}`}
          tone={view.sum.lostRate > 0.1 ? "warn" : undefined}
        />
      </div>

      <Card title="Ventas por día" subtitle="Todos los negocios · pedidos entregados, sin delivery">
        <ColumnChart
          format={formatPrice}
          data={view.sum.byDay.map((d) => ({
            key: d.day,
            label: SHORT_DAY.format(dayDate(d.day)),
            value: d.sales,
            title: LONG_DAY.format(dayDate(d.day)),
            detail: plural(d.orders, "pedido"),
          }))}
        />
      </Card>

      <Card
        title="Por negocio"
        subtitle={range === "month" ? "A cobrar = comisión del mes + mensualidad" : "A cobrar = comisión del periodo (la mensualidad se suma en «Este mes»)"}
      >
        <div className="-mx-4 overflow-x-auto px-4 md:-mx-5 md:px-5">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pb-2 pr-3 font-semibold">Negocio</th>
                <th className="pb-2 pr-3 text-right font-semibold">Entregados</th>
                <th className="pb-2 pr-3 text-right font-semibold">Ventas</th>
                <th className="pb-2 pr-3 text-right font-semibold">Ticket</th>
                <th className="pb-2 pr-3 text-right font-semibold">Prep.</th>
                <th className="pb-2 pr-3 text-right font-semibold">Perdidos</th>
                <th className="pb-2 pr-3 text-right font-semibold">Comisión</th>
                <th className="pb-2 text-right font-semibold">A cobrar</th>
              </tr>
            </thead>
            <tbody>
              {view.perBusiness.map(({ b, s, commission, due }) => (
                <tr key={b.id} className="border-t border-line">
                  <td className="py-2 pr-3">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: b.theme.primary }} aria-hidden />
                      <span className={cn("font-semibold", !b.is_active && "text-muted line-through")}>{b.name}</span>
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {s.delivered}
                    <span className="text-muted">/{s.orders}</span>
                  </td>
                  <td className="py-2 pr-3 text-right font-bold tabular-nums">{formatPrice(s.sales)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(s.avgTicket)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{minutes(s.avgPrep)}</td>
                  <td className={cn("py-2 pr-3 text-right tabular-nums", s.lostRate > 0.1 && "font-bold text-warning")}>{pct(s.lostRate)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatPrice(commission)}
                    <span className="block text-xs text-muted">
                      {b.commission_percent}%{b.monthly_fee > 0 && ` + ${formatPrice(b.monthly_fee)}/mes`}
                    </span>
                  </td>
                  <td className="py-2 text-right font-extrabold tabular-nums">{formatPrice(due)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-line font-extrabold">
                <td className="py-2 pr-3">Total</td>
                <td className="py-2 pr-3 text-right tabular-nums">{view.sum.delivered}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(view.sum.sales)}</td>
                <td colSpan={3} />
                <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(view.commission)}</td>
                <td className="py-2 text-right tabular-nums">{formatPrice(view.perBusiness.reduce((s, x) => s + x.due, 0))}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {directory.businesses.every((b) => !b.commission_percent && !b.monthly_fee) && (
          <p className="mt-3 text-xs text-muted">Ningún negocio tiene comisión ni mensualidad configurada. Se ajusta en Negocios.</p>
        )}
      </Card>

      <Card
        title="Por repartidor"
        subtitle={`Ganancia = ${directory.settings.driver_fee_percent}% del delivery · efectivo = lo que cobró por los negocios y debe entregarles`}
      >
        {view.perDriver.length ? (
          <div className="-mx-4 overflow-x-auto px-4 md:-mx-5 md:px-5">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="pb-2 pr-3 font-semibold">Repartidor</th>
                  <th className="pb-2 pr-3 text-right font-semibold">Entregas</th>
                  <th className="pb-2 pr-3 text-right font-semibold">Ganó</th>
                  <th className="pb-2 pr-3 text-right font-semibold">Efectivo cobrado</th>
                  <th className="pb-2 text-right font-semibold">Retiro → entrega</th>
                </tr>
              </thead>
              <tbody>
                {view.perDriver.map((d) => (
                  <tr key={d.name} className="border-t border-line">
                    <td className="py-2 pr-3 font-semibold">{d.name}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{d.deliveries}</td>
                    <td className="py-2 pr-3 text-right font-bold tabular-nums">{formatPrice(d.earned)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(d.cash)}</td>
                    <td className="py-2 text-right tabular-nums">{minutes(d.times.length ? d.times.reduce((s, x) => s + x, 0) / d.times.length : null)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted">Sin entregas en este periodo.</p>
        )}
        {view.deliveryMargin > 0 && <p className="mt-3 text-xs text-muted">Margen de la plataforma en delivery: {formatPrice(view.deliveryMargin)}</p>}
      </Card>
      <p className="text-xs text-muted">
        {orders.some(isLost) && "Los pedidos rechazados o cancelados no cuentan en ventas ni comisiones. "}Las horas y días son de Venezuela.
      </p>
    </div>
  );
}
