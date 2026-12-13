"use client";
import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import { BarList, ColumnChart } from "@/components/charts/ColumnChart";
import { formatPrice, PAYMENT_METHOD_LABEL } from "@/lib/format";
import type { DemoSampleBusiness } from "@/lib/orders/demo";
import { addDays, dayKey, monthStart, summarize, todayKey, weekStart } from "@/lib/reports/metrics";
import { Card, Kpi, minutes, pct, Pills, plural } from "./Kpi";
import { DemoSamples } from "./DemoSamples";
import { useReportOrders } from "./useReportOrders";

type Range = "7" | "30" | "month";
const SHORT_DAY = new Intl.DateTimeFormat("es-VE", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG_DAY = new Intl.DateTimeFormat("es-VE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const dayDate = (k: string) => new Date(`${k}T12:00:00Z`);
const hourLabel = (h: number) => (h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`);

/** Inicio del panel del dueño: ventas, pedidos, tiempos y gráficas de SU negocio (RLS). */
export function BusinessDashboard({
  businessId,
  rating,
  ratingCount,
  demoSample,
}: {
  businessId: string;
  rating: number;
  ratingCount: number;
  demoSample?: { business: DemoSampleBusiness; zones: { name: string; delivery_fee: number; eta_minutes: number }[] };
}) {
  const [range, setRange] = useState<Range>("7");
  const today = todayKey();
  const loadFrom = [monthStart(today), addDays(today, -29)].sort()[0];
  const { data: orders = [], isPending, isError, refetch } = useReportOrders(businessId, loadFrom, today);

  const view = useMemo(() => {
    const from = range === "7" ? addDays(today, -6) : range === "30" ? addDays(today, -29) : monthStart(today);
    const inRange = orders.filter((o) => dayKey(o.created_at) >= from);
    const s = (since: string) => summarize(orders.filter((o) => dayKey(o.created_at) >= since), since, today);
    return { from, sum: summarize(inRange, from, today), today: s(today), week: s(weekStart(today)), month: s(monthStart(today)) };
  }, [orders, range, today]);

  if (isError)
    return (
      <p className="rounded-xl bg-danger/10 p-4 text-sm">
        No se pudieron cargar las métricas.{" "}
        <button className="font-bold underline" onClick={() => refetch()}>
          Reintentar
        </button>
      </p>
    );

  const { sum } = view;
  return (
    <div className="space-y-5" aria-busy={isPending}>
      {demoSample && <DemoSamples businesses={[demoSample.business]} zones={demoSample.zones} scope={businessId} />}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        <Kpi label="Ventas de hoy" value={formatPrice(view.today.sales)} hint={`${view.today.delivered} entregados`} />
        <Kpi label="Esta semana" value={formatPrice(view.week.sales)} hint={`${view.week.delivered} entregados`} />
        <Kpi label="Este mes" value={formatPrice(view.month.sales)} hint={`${view.month.delivered} entregados`} />
        <Kpi label="Calificación" value={ratingCount ? `${rating.toFixed(1)} ★` : "—"} hint={ratingCount ? `${ratingCount} reseñas` : "Aún sin reseñas"} />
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        <Kpi label="Pedidos" value={String(sum.orders)} hint={`${sum.delivered} entregados`} />
        <Kpi label="Ticket promedio" value={formatPrice(sum.avgTicket)} hint="Sin delivery" />
        <Kpi label="Preparación promedio" value={minutes(sum.avgPrep)} hint="De aceptado a listo" />
        <Kpi
          label="Rechazados o cancelados"
          value={pct(sum.lostRate)}
          hint={`${sum.lost} de ${sum.orders}`}
          tone={sum.lostRate > 0.1 ? "warn" : undefined}
        />
      </div>
      {sum.lostRate > 0.1 && (
        <p className="flex items-center gap-2 rounded-xl bg-warning/10 px-4 py-2 text-sm text-warning">
          <AlertTriangle className="h-4 w-4 shrink-0" /> Más de 1 de cada 10 pedidos no se completó. Revisa agotados y horarios.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Ventas por día" subtitle="Pedidos entregados, sin delivery">
          <ColumnChart
            format={formatPrice}
            data={sum.byDay.map((d) => ({
              key: d.day,
              label: SHORT_DAY.format(dayDate(d.day)),
              value: d.sales,
              title: LONG_DAY.format(dayDate(d.day)),
              detail: `${plural(d.orders, "pedido")}`,
            }))}
          />
        </Card>
        <Card title="Horas pico" subtitle="Pedidos recibidos por hora del día">
          <ColumnChart
            format={(v) => String(v)}
            labelEvery={3}
            data={sum.byHour.map((h) => ({
              key: String(h.hour),
              label: hourLabel(h.hour),
              value: h.orders,
              title: `${hourLabel(h.hour)} – ${hourLabel((h.hour + 1) % 24)}`,
              detail: "pedidos",
            }))}
          />
        </Card>
        <Card title="Más vendidos" subtitle="Unidades entregadas">
          <BarList
            format={(v) => `${v} u.`}
            data={sum.topProducts.slice(0, 8).map((p) => ({ key: p.name, label: p.name, value: p.quantity, detail: formatPrice(p.revenue) }))}
          />
        </Card>
        <Card title="Formas de pago" subtitle="Ventas entregadas por método">
          <BarList
            format={formatPrice}
            data={sum.payments.map((p) => ({
              key: p.method,
              label: PAYMENT_METHOD_LABEL[p.method],
              value: p.sales,
              detail: `${plural(p.orders, "pedido")} · ${pct(sum.delivered ? p.orders / sum.delivered : 0)}`,
            }))}
          />
        </Card>
      </div>
    </div>
  );
}
