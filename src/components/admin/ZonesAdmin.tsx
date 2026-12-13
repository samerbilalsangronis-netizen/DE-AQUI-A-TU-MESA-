"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { saveZone } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Zone } from "@/types/domain";
import { inputCls, ResultNote, SaveButton, useAction } from "./ui";

/** Zonas de envío con su tarifa y tiempo estimado. Se desactivan en vez de borrarse (los pedidos viejos las usan). */
export function ZonesAdmin({ zones, driverFeePercent }: { zones: Zone[]; driverFeePercent: number }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        El cliente elige su zona al pedir y paga esa tarifa de delivery. El repartidor gana el {driverFeePercent}% de la tarifa.
      </p>
      <ul className="space-y-2">
        {zones.map((z) => (
          <ZoneRow key={z.id} zone={z} />
        ))}
        {adding ? (
          <ZoneRow zone={{ id: "", name: "", delivery_fee: 4000, eta_minutes: 20, is_active: true, sort_order: zones.length }} onSaved={() => setAdding(false)} />
        ) : (
          <li>
            <button type="button" onClick={() => setAdding(true)} className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-brand px-5 font-extrabold text-on-brand">
              <Plus className="h-5 w-5" /> Nueva zona
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

function ZoneRow({ zone, onSaved }: { zone: Zone; onSaved?: () => void }) {
  const [f, setF] = useState({
    name: zone.name,
    delivery_fee: String(zone.delivery_fee),
    eta_minutes: String(zone.eta_minutes),
    is_active: zone.is_active,
    sort_order: String(zone.sort_order),
  });
  const { pending, result, run } = useAction();
  const dirty =
    !zone.id ||
    f.name !== zone.name ||
    Number(f.delivery_fee) !== zone.delivery_fee ||
    Number(f.eta_minutes) !== zone.eta_minutes ||
    f.is_active !== zone.is_active ||
    Number(f.sort_order) !== zone.sort_order;
  return (
    <li className={cn("rounded-[var(--radius-card)] bg-ink-2 p-3", !f.is_active && "opacity-70")}>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveZone({ id: zone.id || undefined, ...f }), onSaved);
        }}
      >
        <label className="min-w-40 flex-[2]">
          <span className="mb-1 block text-xs font-semibold text-muted">Zona</span>
          <input required value={f.name} onChange={(e) => setF((x) => ({ ...x, name: e.target.value }))} className={inputCls} placeholder="Ej. Centro" />
        </label>
        <label className="w-36">
          <span className="mb-1 block text-xs font-semibold text-muted">Tarifa · {formatPrice(Number(f.delivery_fee) || 0)}</span>
          <input type="number" min={0} step={500} value={f.delivery_fee} onChange={(e) => setF((x) => ({ ...x, delivery_fee: e.target.value }))} className={inputCls} />
        </label>
        <label className="w-24">
          <span className="mb-1 block text-xs font-semibold text-muted">Minutos</span>
          <input type="number" min={1} max={240} value={f.eta_minutes} onChange={(e) => setF((x) => ({ ...x, eta_minutes: e.target.value }))} className={inputCls} />
        </label>
        <label className="w-20">
          <span className="mb-1 block text-xs font-semibold text-muted">Orden</span>
          <input type="number" min={0} max={999} value={f.sort_order} onChange={(e) => setF((x) => ({ ...x, sort_order: e.target.value }))} className={inputCls} />
        </label>
        <label className="flex h-12 items-center gap-2 px-1 text-sm font-semibold">
          <input type="checkbox" checked={f.is_active} onChange={(e) => setF((x) => ({ ...x, is_active: e.target.checked }))} className="h-5 w-5 accent-[var(--brand-primary)]" />
          Activa
        </label>
        {dirty && <SaveButton pending={pending}>{zone.id ? "Guardar" : "Crear"}</SaveButton>}
      </form>
      {result && <div className="mt-2">{<ResultNote result={result} />}</div>}
    </li>
  );
}
