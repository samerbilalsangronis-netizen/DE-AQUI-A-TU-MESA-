"use client";
import { Bike, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { saveDriver } from "@/app/admin/actions";
import { Sheet } from "@/components/ui/Sheet";
import type { AdminAccount, AdminDriver } from "@/lib/admin-types";
import { cn } from "@/lib/utils";
import { AccountForm, AccountRow } from "./Accounts";
import { Field, inputCls, ResultNote, SaveButton, Switch, useAction } from "./ui";

const ago = (iso: string | null) => {
  if (!iso) return "nunca";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 2) return "ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  return h < 48 ? `hace ${h} h` : `hace ${Math.round(h / 24)} días`;
};

export function DriversAdmin({ drivers, accounts }: { drivers: AdminDriver[]; accounts: AdminAccount[] }) {
  const [editing, setEditing] = useState<AdminDriver | null>(null);
  const [adding, setAdding] = useState(false);
  const byId = new Map(accounts.map((a) => [a.id, a]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {drivers.filter((d) => d.is_active).length} activos · {drivers.filter((d) => d.is_active && d.is_online).length} disponibles ahora
        </p>
        <button type="button" onClick={() => setAdding(true)} className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-brand px-5 font-extrabold text-on-brand">
          <Plus className="h-5 w-5" /> Nuevo repartidor
        </button>
      </div>
      {drivers.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {drivers.map((d) => {
            const acc = byId.get(d.id);
            return (
              <li key={d.id} className={cn("rounded-[var(--radius-card)] bg-ink-2 p-4", !d.is_active && "opacity-70")}>
                <div className="flex items-center gap-3">
                  <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-xl", d.is_online && d.is_active ? "bg-success/20 text-success" : "bg-cream/5 text-muted")}>
                    <Bike className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold">{d.name}</p>
                    <p className="truncate text-xs text-muted">
                      {[d.vehicle, d.plate, d.phone].filter(Boolean).join(" · ") || "Sin datos del vehículo"}
                    </p>
                    <p className={cn("text-xs font-semibold", !d.is_active ? "text-danger" : d.is_online ? "text-success" : "text-muted")}>
                      {!d.is_active ? "Suspendido" : d.is_online ? "Disponible" : "En pausa"} · última señal {ago(d.last_seen_at)}
                    </p>
                  </div>
                  <button type="button" onClick={() => setEditing(d)} className="pressable inline-flex items-center gap-1.5 rounded-full bg-cream/5 px-3 py-2 text-sm font-semibold">
                    <Pencil className="h-4 w-4" /> Editar
                  </button>
                </div>
                {acc && (
                  <ul className="mt-3 border-t border-line">
                    <AccountRow account={acc} showRole={false} />
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-[var(--radius-card)] bg-ink-2 p-6 text-center text-muted">Todavía no hay repartidores.</p>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} title="Nuevo repartidor">
        {adding && <AccountForm roles={["driver"]} onDone={() => setAdding(false)} />}
      </Sheet>
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={`Editar ${editing?.name ?? ""}`}>
        {editing && <DriverForm key={editing.id} driver={editing} />}
      </Sheet>
    </div>
  );
}

function DriverForm({ driver }: { driver: AdminDriver }) {
  const [f, setF] = useState({
    full_name: driver.name,
    phone: driver.phone ?? "",
    vehicle: driver.vehicle ?? "",
    plate: driver.plate ?? "",
    is_active: driver.is_active,
  });
  const { pending, result, run } = useAction();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveDriver({ id: driver.id, ...f }));
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre">
          <input required value={f.full_name} onChange={set("full_name")} className={inputCls} />
        </Field>
        <Field label="Teléfono" hint="Lo ve el negocio y el cliente al llevar un pedido">
          <input value={f.phone} onChange={set("phone")} inputMode="tel" className={inputCls} />
        </Field>
        <Field label="Vehículo">
          <input value={f.vehicle} onChange={set("vehicle")} className={inputCls} />
        </Field>
        <Field label="Placa">
          <input value={f.plate} onChange={set("plate")} className={inputCls} />
        </Field>
      </div>
      <Switch
        checked={f.is_active}
        onChange={(v) => setF((x) => ({ ...x, is_active: v }))}
        label="Activo"
        hint="Suspendido: no recibe avisos ni puede tomar pedidos"
      />
      <ResultNote result={result} />
      <SaveButton pending={pending} className="w-full" />
    </form>
  );
}
