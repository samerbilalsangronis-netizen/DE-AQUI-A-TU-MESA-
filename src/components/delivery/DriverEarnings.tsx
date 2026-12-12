"use client";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Bike, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import type { DriverOrder, DriverRepo } from "@/lib/delivery/types";
import { parseDbError } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type Range = "today" | "week";

function rangeOf(r: Range): { from: Date; to: Date } {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  if (r === "week") {
    // semana de lunes a domingo
    const dow = (from.getDay() + 6) % 7;
    from.setDate(from.getDate() - dow);
  }
  const to = new Date();
  to.setHours(24, 0, 0, 0);
  return { from, to };
}

const WEEKDAYS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const hour = (iso: string) => new Date(iso).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit", hour12: true });

/** Ganancias del repartidor: hoy / esta semana, efectivo por entregar y entregas del día */
export function DriverEarningsView({ repo, today }: { repo: DriverRepo; today: DriverOrder[] }) {
  const [range, setRange] = useState<Range>("today");
  const { from, to } = useMemo(() => rangeOf(range), [range]);
  // la clave incluye las entregas de hoy: al entregar una, se recalcula
  const doneKey = today.filter((o) => o.status === "delivered").length;
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["driver", "earnings", range, doneKey],
    queryFn: () => repo.earnings(from, to),
  });

  const week = useMemo(() => {
    if (range !== "week" || !data) return [];
    return WEEKDAYS.map((label, i) => {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      const key = d.toLocaleDateString("en-CA");
      const hit = data.by_day.find((x) => x.day === key);
      return { label, earned: hit?.earned ?? 0, deliveries: hit?.deliveries ?? 0, isToday: key === new Date().toLocaleDateString("en-CA") };
    });
  }, [data, range, from]);
  const max = Math.max(1, ...week.map((w) => w.earned));

  return (
    <section aria-label="Ganancias" className="space-y-4">
      <div className="inline-grid grid-cols-2 gap-1 rounded-full bg-ink-2 p-1">
        {(["today", "week"] as Range[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            aria-pressed={range === r}
            className={cn("h-10 rounded-full px-5 text-sm font-bold", range === r ? "bg-cream text-ink" : "text-muted")}
          >
            {r === "today" ? "Hoy" : "Esta semana"}
          </button>
        ))}
      </div>

      {isError ? (
        <p className="rounded-2xl bg-danger/15 px-4 py-3 text-sm font-semibold text-danger">{parseDbError(error).message}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={Wallet} label="Ganaste" value={isPending ? "…" : formatPrice(data!.earned)} accent />
          <Stat icon={Bike} label="Entregas" value={isPending ? "…" : String(data!.deliveries)} />
          <div className="col-span-2 rounded-[22px] bg-warning/12 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-warning">
              <Banknote className="h-4 w-4" /> Efectivo por entregar a los negocios
            </p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">{isPending ? "…" : formatPrice(data!.cash_to_remit)}</p>
            <p className="mt-1 text-xs text-muted">Lo que cobraste en efectivo menos tu tarifa de envío.</p>
          </div>
        </div>
      )}

      {range === "week" && data && (
        <div className="rounded-[22px] bg-ink-2 p-4">
          <p className="mb-3 text-sm font-bold text-muted">Ganancia por día</p>
          <div className="flex h-36 items-end gap-2" role="img" aria-label="Ganancia por día de la semana">
            {week.map((w) => (
              <div key={w.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                {w.earned > 0 && <span className="text-[10px] font-bold tabular-nums text-muted">{w.deliveries}</span>}
                <div
                  className={cn("w-full rounded-t-lg", w.isToday ? "bg-brand" : "bg-cream/20")}
                  style={{ height: `${Math.max(w.earned ? 6 : 2, (w.earned / max) * 100)}%` }}
                  title={`${w.label}: ${formatPrice(w.earned)} · ${w.deliveries} entregas`}
                />
                <span className={cn("text-xs", w.isToday ? "font-extrabold text-cream" : "text-muted")}>{w.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-bold text-muted">Tus entregas de hoy</p>
        {today.length ? (
          <ul className="divide-y divide-line rounded-[22px] bg-ink-2">
            {today.map((o) => (
              <li key={o.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="w-16 shrink-0 tabular-nums text-muted">{hour(o.delivered_at ?? o.cancelled_at ?? o.created_at)}</span>
                <span className="min-w-0 flex-1 truncate">
                  <b>{o.business.name}</b> → {o.zone_name ?? "—"}
                  {o.status !== "delivered" && <span className="block truncate text-xs text-danger">Cancelado{o.cancel_reason ? `: ${o.cancel_reason}` : ""}</span>}
                </span>
                <span className={cn("font-extrabold tabular-nums", o.status === "delivered" ? "text-success" : "text-muted line-through")}>
                  {formatPrice(o.earning)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[22px] border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Todavía no has hecho entregas hoy.</p>
        )}
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value, accent }: { icon: typeof Wallet; label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-[22px] bg-ink-2 p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-muted">
        <Icon className="h-4 w-4" /> {label}
      </p>
      <p className={cn("mt-1 text-3xl font-extrabold tabular-nums", accent && "text-success")}>{value}</p>
    </div>
  );
}
