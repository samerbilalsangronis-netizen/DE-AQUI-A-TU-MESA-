import { cn } from "@/lib/utils";

/** Cifra destacada con su etiqueta y una línea de contexto */
export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "warn" }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-ink-2 p-4">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold tabular-nums", tone === "warn" ? "text-warning" : "text-cream")}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Card({ title, subtitle, children, className }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[var(--radius-card)] bg-ink-2 p-4 md:p-5", className)}>
      <h2 className="font-extrabold">{title}</h2>
      {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Pills<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "pressable rounded-full px-4 py-2 text-sm font-semibold",
            value === o.value ? "bg-brand text-on-brand" : "bg-cream/5 text-muted hover:text-cream",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const pct = (v: number) => `${(v * 100).toFixed(v > 0 && v < 0.1 ? 1 : 0)}%`;
export const minutes = (v: number | null) => (v == null ? "—" : `${Math.round(v)} min`);
/** 1 pedido · 3 pedidos */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
