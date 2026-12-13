"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface Column {
  key: string;
  /** Etiqueta corta del eje (se muestran solo algunas si no caben) */
  label: string;
  value: number;
  /** Texto del tooltip y de la tabla */
  title: string;
  detail?: string;
}

/**
 * Columnas de una sola serie (sin leyenda: el título dice qué se mide).
 * Columnas de máx. 24 px con punta redondeada, rejilla fina, tooltip al pasar
 * el dedo o el mouse y tabla accesible ("Ver tabla").
 */
export function ColumnChart({
  data,
  format,
  height = 180,
  labelEvery,
  className,
}: {
  data: Column[];
  format: (v: number) => string;
  height?: number;
  /** Mostrar 1 de cada N etiquetas del eje */
  labelEvery?: number;
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(...data.map((d) => d.value), 0);
  const top = niceMax(max);
  const ticks = [0, top / 2, top];
  const every = labelEvery ?? Math.max(1, Math.ceil(data.length / 8));
  const active = hover != null ? data[hover] : null;

  return (
    <div className={className}>
      {table ? (
        <div className="max-h-72 overflow-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <tbody>
              {data.map((d) => (
                <tr key={d.key} className="border-b border-line last:border-0">
                  <td className="px-3 py-1.5 text-muted">{d.title}</td>
                  <td className="px-3 py-1.5 text-right font-bold tabular-nums">{format(d.value)}</td>
                  {d.detail && <td className="px-3 py-1.5 text-right text-muted">{d.detail}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative flex gap-2" onMouseLeave={() => setHover(null)}>
          {/* eje Y */}
          <div className="relative w-12 shrink-0 text-right text-[11px] tabular-nums text-muted" style={{ height }}>
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (top ? (t / top) * 100 : 0)}%` }}>
                {compact(t, format)}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative" style={{ height }}>
              {ticks.map((t) => (
                <div key={t} className="absolute inset-x-0 border-t border-line" style={{ top: `${100 - (top ? (t / top) * 100 : 0)}%` }} />
              ))}
              <div className="absolute inset-0 flex items-end">
                {data.map((d, i) => (
                  <button
                    key={d.key}
                    type="button"
                    aria-label={`${d.title}: ${format(d.value)}`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onClick={() => setHover(i)}
                    className="group flex h-full min-w-0 flex-1 items-end justify-center px-px outline-none"
                  >
                    <span
                      className={cn("block w-full max-w-6 rounded-t bg-terracotta transition-opacity", hover != null && hover !== i && "opacity-45")}
                      style={{ height: `${top ? (d.value / top) * 100 : 0}%`, minHeight: d.value > 0 ? 2 : 0 }}
                    />
                  </button>
                ))}
              </div>
              {active && (
                <div
                  role="status"
                  className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-cream px-2.5 py-1.5 text-xs text-ink shadow-lg"
                  style={{ left: `${((hover! + 0.5) / data.length) * 100}%` }}
                >
                  <p className="font-bold">{active.title}</p>
                  <p className="tabular-nums">
                    {format(active.value)}
                    {active.detail && <span className="text-ink/60"> · {active.detail}</span>}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-1 flex text-[11px] text-muted">
              {data.map((d, i) => (
                <span key={d.key} className="min-w-0 flex-1 truncate text-center">
                  {i % every === 0 ? d.label : ""}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      <button type="button" onClick={() => setTable((t) => !t)} className="mt-2 text-xs font-semibold text-muted underline-offset-2 hover:text-cream hover:underline">
        {table ? "Ver gráfica" : "Ver tabla"}
      </button>
    </div>
  );
}

/** Lista de barras horizontales de una serie: nombre a la izquierda, valor al final. */
export function BarList({
  data,
  format,
  empty = "Sin datos en este periodo",
}: {
  data: { key: string; label: string; value: number; detail?: string }[];
  format: (v: number) => string;
  empty?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 0);
  if (!data.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.key} title={d.detail ? `${d.label}: ${format(d.value)} · ${d.detail}` : undefined}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{d.label}</span>
            <span className="shrink-0 font-bold tabular-nums">{format(d.value)}</span>
          </div>
          <div className="h-2.5 rounded-r bg-cream/5">
            <div className="h-full rounded-r bg-terracotta" style={{ width: `${max ? Math.max((d.value / max) * 100, 1.5) : 0}%` }} />
          </div>
          {d.detail && <p className="mt-0.5 text-xs text-muted">{d.detail}</p>}
        </li>
      ))}
    </ul>
  );
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

/** Ticks del eje: $1.000.000 → $1M, 25.000 → 25K */
function compact(v: number, format: (v: number) => string) {
  const s = format(v);
  if (v >= 1_000_000) return s.replace(/[\d.]+$/, `${+(v / 1_000_000).toFixed(1)}M`);
  if (v >= 10_000) return s.replace(/[\d.]+$/, `${Math.round(v / 1000)}K`);
  return s;
}
