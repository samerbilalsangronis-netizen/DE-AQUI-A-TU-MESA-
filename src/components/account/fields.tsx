"use client";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export const inputCls =
  "h-14 w-full rounded-2xl border border-line bg-ink-2 px-4 text-cream outline-none transition-colors placeholder:text-muted/70 focus:border-brand aria-[invalid=true]:border-danger";

/** Solo rutas internas (evita redirecciones a otros sitios con ?next=) */
export function safeNext(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="pt-safe mx-auto flex min-h-[calc(100dvh-var(--bottom-nav-h))] max-w-sm flex-col justify-center px-5 py-10 md:min-h-dvh">
      <Link href="/" className="mb-8 self-start" aria-label="Inicio">
        <Logo />
      </Link>
      <h1 className="display text-5xl">{title}</h1>
      {subtitle && <p className="mb-7 mt-3 text-muted">{subtitle}</p>}
      {!subtitle && <div className="mb-7" />}
      {children}
    </main>
  );
}

export function Field({
  label,
  error,
  hint,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: string }) {
  const id = useId();
  return (
    <div className={cn("block", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
        className={inputCls}
        {...props}
      />
      {error ? (
        <span id={`${id}-e`} className="mt-1.5 block text-sm font-semibold text-danger">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-h`} className="mt-1.5 block text-xs text-muted">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function PasswordField(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Field {...props} type={show ? "text" : "password"} className="[&_input]:pr-14" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="pressable absolute right-2 top-[30px] grid h-12 w-12 place-items-center rounded-full text-muted"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
      {children}
    </p>
  );
}

export function FormNote({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "success" | "warning" }) {
  return (
    <p
      role="status"
      className={cn(
        "rounded-2xl px-4 py-3 text-sm",
        tone === "success" && "bg-success/15 text-success",
        tone === "warning" && "bg-warning/10 text-warning",
        tone === "info" && "bg-cream/5 text-muted",
      )}
    >
      {children}
    </p>
  );
}
