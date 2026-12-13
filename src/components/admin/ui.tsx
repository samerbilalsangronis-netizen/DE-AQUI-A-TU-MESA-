"use client";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export const inputCls =
  "h-12 w-full rounded-xl border border-line bg-ink px-3 text-base outline-none placeholder:text-muted/60 focus:border-brand disabled:opacity-50";

export function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-3 text-left">
      <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-success" : "bg-cream/15")}>
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-cream transition-all", checked ? "left-6" : "left-1")} />
      </span>
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </button>
  );
}

export function PasswordInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        autoComplete="new-password"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputCls, "pr-12")}
      />
      <button
        type="button"
        aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

/** Ejecuta una acción del servidor, muestra el resultado y refresca los datos de la página */
export function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const run = (fn: () => Promise<ActionResult>, onOk?: (r: ActionResult) => void) =>
    start(async () => {
      const r = await fn();
      setResult(r);
      if (r.ok) {
        router.refresh();
        onOk?.(r);
      }
    });
  return { pending, result, run, clear: () => setResult(null) };
}

export function ResultNote({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p role="status" className={cn("rounded-xl px-3 py-2 text-sm font-semibold", result.ok ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>
      {result.ok ? result.message : result.error}
    </p>
  );
}

export function SaveButton({ pending, children = "Guardar", className }: { pending: boolean; children?: React.ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn("pressable inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-extrabold text-on-brand disabled:opacity-50", className)}
    >
      {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
      {children}
    </button>
  );
}

/** Contraseña legible y fácil de dictar: 3 sílabas + 4 números (ej. "Lamopi-4821") */
export function suggestPassword() {
  const s = ["la", "ma", "pi", "to", "ru", "ne", "so", "ga", "be", "ti", "lo", "ca", "du", "fe"];
  const r = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const w = Array.from({ length: 3 }, () => s[r(s.length)]).join("");
  return `${w[0].toUpperCase()}${w.slice(1)}-${1000 + r(9000)}`;
}

export const ROLE_LABEL = {
  business_owner: "Dueño",
  business_staff: "Cocina",
  driver: "Repartidor",
  admin: "Administrador",
} as const;
