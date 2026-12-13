"use client";
import { KeyRound, UserMinus, Wand2 } from "lucide-react";
import { useState } from "react";
import { createAccount, revokeAccess, setPassword, type AccountInput } from "@/app/admin/actions";
import type { AdminAccount } from "@/lib/admin-types";
import { Field, inputCls, PasswordInput, ResultNote, ROLE_LABEL, SaveButton, suggestPassword, useAction } from "./ui";

type Role = AccountInput["role"];

/**
 * Crear una cuenta con acceso a un panel. La persona entra con este correo y contraseña
 * (el correo queda confirmado). Si el correo ya existe, se le asigna el rol.
 */
export function AccountForm({
  roles,
  businessId,
  onDone,
}: {
  roles: Role[];
  businessId?: string;
  onDone?: () => void;
}) {
  const [f, setF] = useState({ email: "", password: suggestPassword(), full_name: "", phone: "", role: roles[0], vehicle: "Moto", plate: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const { pending, result, run } = useAction();
  const created = result?.ok ? { email: f.email, password: f.password } : null;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => createAccount({ ...f, business_id: businessId ?? null }));
      }}
    >
      {roles.length > 1 && (
        <Field label="Tipo de cuenta">
          <select value={f.role} onChange={set("role")} className={inputCls}>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r === "business_owner" ? "Dueño (todo el panel)" : r === "business_staff" ? "Cocina (solo pedidos y agotados)" : ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre">
          <input required value={f.full_name} onChange={set("full_name")} className={inputCls} placeholder="Ej. José Pérez" />
        </Field>
        <Field label="Teléfono">
          <input value={f.phone} onChange={set("phone")} inputMode="tel" className={inputCls} placeholder="0414-1234567" />
        </Field>
        <Field label="Correo para entrar" className="sm:col-span-2">
          <input required type="email" value={f.email} onChange={set("email")} autoComplete="off" className={inputCls} placeholder="correo@ejemplo.com" />
        </Field>
        <Field label="Contraseña" hint="Mínimo 8 caracteres. Anótala: después no se puede ver, solo cambiar." className="sm:col-span-2">
          <div className="flex gap-2">
            <div className="flex-1">
              <PasswordInput value={f.password} onChange={(v) => setF((x) => ({ ...x, password: v }))} />
            </div>
            <button
              type="button"
              aria-label="Sugerir otra contraseña"
              onClick={() => setF((x) => ({ ...x, password: suggestPassword() }))}
              className="pressable grid h-12 w-12 place-items-center rounded-xl bg-cream/5"
            >
              <Wand2 className="h-5 w-5" />
            </button>
          </div>
        </Field>
        {f.role === "driver" && (
          <>
            <Field label="Vehículo">
              <input value={f.vehicle} onChange={set("vehicle")} className={inputCls} />
            </Field>
            <Field label="Placa">
              <input value={f.plate} onChange={set("plate")} className={inputCls} />
            </Field>
          </>
        )}
      </div>
      <ResultNote result={result} />
      {created && (
        <div className="rounded-xl border border-success/30 p-3 text-sm">
          <p className="font-bold">Datos para entregarle:</p>
          <p className="mt-1 select-all font-mono">
            {typeof window !== "undefined" ? window.location.origin : ""}/login · {created.email} · {created.password}
          </p>
        </div>
      )}
      <div className="flex gap-2">
        <SaveButton pending={pending}>Crear cuenta</SaveButton>
        {onDone && result?.ok && (
          <button type="button" onClick={onDone} className="pressable h-12 rounded-full bg-cream/5 px-5 font-bold">
            Listo
          </button>
        )}
      </div>
    </form>
  );
}

/** Una cuenta: nombre, correo, rol y acciones (cambiar contraseña, quitar acceso) */
export function AccountRow({ account, showRole = true }: { account: AdminAccount; showRole?: boolean }) {
  const [mode, setMode] = useState<"idle" | "password" | "revoke">("idle");
  const [pw, setPw] = useState("");
  const { pending, result, run, clear } = useAction();
  return (
    <li className="py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            {account.full_name ?? "Sin nombre"}
            {showRole && <span className="ml-2 rounded-full bg-cream/5 px-2 py-0.5 text-xs font-semibold text-muted">{ROLE_LABEL[account.role]}</span>}
          </p>
          <p className="truncate text-xs text-muted">{account.email ?? "correo no disponible"}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            clear();
            setPw(suggestPassword());
            setMode(mode === "password" ? "idle" : "password");
          }}
          className="pressable inline-flex items-center gap-1.5 rounded-full bg-cream/5 px-3 py-2 text-xs font-semibold"
        >
          <KeyRound className="h-4 w-4" /> Contraseña
        </button>
        <button
          type="button"
          onClick={() => {
            clear();
            setMode(mode === "revoke" ? "idle" : "revoke");
          }}
          className="pressable inline-flex items-center gap-1.5 rounded-full bg-cream/5 px-3 py-2 text-xs font-semibold text-danger"
        >
          <UserMinus className="h-4 w-4" /> Quitar acceso
        </button>
      </div>
      {mode === "password" && (
        <form
          className="mt-2 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => setPassword(account.id, pw));
          }}
        >
          <div className="min-w-48 flex-1">
            <PasswordInput value={pw} onChange={setPw} />
          </div>
          <SaveButton pending={pending}>Cambiar</SaveButton>
        </form>
      )}
      {mode === "revoke" && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-danger/10 p-3 text-sm">
          <p className="flex-1">
            {account.full_name} ya no podrá entrar al panel. Sus pedidos e historial se conservan.
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => revokeAccess(account.id))}
            className="pressable rounded-full bg-danger px-4 py-2 font-bold text-white disabled:opacity-50"
          >
            Sí, quitar acceso
          </button>
        </div>
      )}
      {result && <div className="mt-2">{<ResultNote result={result} />}</div>}
    </li>
  );
}
