"use client";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { Sheet } from "@/components/ui/Sheet";
import type { AdminAccount, PlatformSettings } from "@/lib/admin-types";
import { AccountForm, AccountRow } from "./Accounts";
import { Field, inputCls, ResultNote, SaveButton, useAction } from "./ui";

/** Reglas de despacho, pago al repartidor, tasas de cambio y administradores */
export function SettingsAdmin({ settings, admins }: { settings: PlatformSettings; admins: AdminAccount[] }) {
  const [f, setF] = useState({
    dispatch_on: settings.dispatch_on,
    dispatch_timeout_minutes: String(settings.dispatch_timeout_minutes),
    driver_fee_percent: String(settings.driver_fee_percent),
    support_phone: settings.support_phone ?? "",
    usd: settings.exchange_rates.usd ? String(settings.exchange_rates.usd) : "",
    bs: settings.exchange_rates.bs ? String(settings.exchange_rates.bs) : "",
  });
  const [adding, setAdding] = useState(false);
  const { pending, result, run } = useAction();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        className="space-y-5 rounded-[var(--radius-card)] bg-ink-2 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() =>
            saveSettings({
              dispatch_on: f.dispatch_on,
              dispatch_timeout_minutes: f.dispatch_timeout_minutes,
              driver_fee_percent: f.driver_fee_percent,
              support_phone: f.support_phone,
              exchange_rates: { usd: f.usd || undefined, bs: f.bs || undefined },
            }),
          );
        }}
      >
        <h2 className="font-extrabold">Repartidores</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Avisar a los repartidores cuando el pedido está…">
            <select value={f.dispatch_on} onChange={set("dispatch_on")} className={inputCls}>
              <option value="accepted">Aceptado por el negocio (llegan antes)</option>
              <option value="ready_for_pickup">Listo para retirar</option>
            </select>
          </Field>
          <Field label="Reenviar el aviso si nadie lo toma en (min)" hint="También te avisa a ti">
            <input type="number" min={1} max={60} value={f.dispatch_timeout_minutes} onChange={set("dispatch_timeout_minutes")} className={inputCls} />
          </Field>
          <Field label="El repartidor gana (% del delivery)" hint="100 = toda la tarifa de la zona es para él">
            <input type="number" min={0} max={100} value={f.driver_fee_percent} onChange={set("driver_fee_percent")} className={inputCls} />
          </Field>
          <Field label="Teléfono de soporte" hint="Para clientes y aliados">
            <input value={f.support_phone} onChange={set("support_phone")} inputMode="tel" className={inputCls} />
          </Field>
        </div>
        <h2 className="pt-2 font-extrabold">Tasas de cambio</h2>
        <p className="-mt-3 text-xs text-muted">Los precios están en pesos. Con estas tasas la tienda muestra el equivalente en dólares y bolívares. Déjalas vacías para no mostrarlo.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pesos por 1 dólar">
            <input type="number" min={0} step="any" value={f.usd} onChange={set("usd")} className={inputCls} placeholder="Ej. 4000" />
          </Field>
          <Field label="Pesos por 1 bolívar">
            <input type="number" min={0} step="any" value={f.bs} onChange={set("bs")} className={inputCls} placeholder="Ej. 40" />
          </Field>
        </div>
        <ResultNote result={result} />
        <SaveButton pending={pending} className="w-full" />
      </form>

      <section className="rounded-[var(--radius-card)] bg-ink-2 p-5">
        <h2 className="font-extrabold">Administradores</h2>
        <p className="text-xs text-muted">Tienen acceso a todo. Agrega solo personas de confianza.</p>
        <ul className="mt-2 divide-y divide-line">
          {admins.map((a) => (
            <AccountRow key={a.id} account={a} showRole={false} />
          ))}
        </ul>
        <button type="button" onClick={() => setAdding(true)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
          <UserPlus className="h-4 w-4" /> Agregar administrador
        </button>
      </section>
      <Sheet open={adding} onClose={() => setAdding(false)} title="Nuevo administrador">
        {adding && <AccountForm roles={["admin"]} onDone={() => setAdding(false)} />}
      </Sheet>
    </div>
  );
}
