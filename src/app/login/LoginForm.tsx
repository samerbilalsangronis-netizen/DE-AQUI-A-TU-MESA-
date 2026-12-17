"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { Captcha, captchaEnabled, type CaptchaHandle } from "@/components/account/Captcha";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { signIn, type LoginState } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const captcha = useRef<CaptchaHandle>(null);
  const [token, setToken] = useState<string | null>(null);
  // Cada token sirve una sola vez: si el intento falla, se pide otro
  useEffect(() => {
    if (state.error) captcha.current?.reset();
  }, [state]);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <input type="hidden" name="captchaToken" value={token ?? ""} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-muted">Correo</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          className="h-14 w-full rounded-2xl border border-line bg-ink-2 px-4 text-cream outline-none transition-colors focus:border-terracotta"
          placeholder="tu@correo.com"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-muted">Contraseña</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={6}
          className="h-14 w-full rounded-2xl border border-line bg-ink-2 px-4 text-cream outline-none transition-colors focus:border-terracotta"
          placeholder="••••••••"
        />
      </label>
      <Captcha ref={captcha} onToken={setToken} />
      {state.error && (
        <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending || (captchaEnabled && !token)}>
        {pending && <Loader2 className="h-5 w-5 animate-spin" />} Entrar
      </Button>
    </form>
  );
}
