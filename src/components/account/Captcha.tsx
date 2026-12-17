"use client";
import Script from "next/script";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const captchaEnabled = Boolean(SITE_KEY);

interface Turnstile {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

export interface CaptchaHandle {
  /** Cada token sirve una sola vez: tras usarlo hay que pedir otro */
  reset: () => void;
}

/**
 * Cloudflare Turnstile ("no soy un robot", casi siempre invisible).
 * Supabase Auth valida el token del lado del servidor con la clave secreta.
 * Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY no se muestra nada (y onToken nunca se llama).
 */
export const Captcha = forwardRef<CaptchaHandle, { onToken: (t: string | null) => void }>(function Captcha({ onToken }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const cb = useRef(onToken);
  cb.current = onToken;

  const mount = useCallback(() => {
    if (!box.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(box.current, {
      sitekey: SITE_KEY,
      language: "es",
      theme: "dark",
      callback: (t: string) => cb.current(t),
      "expired-callback": () => cb.current(null),
      "error-callback": () => cb.current(null),
    });
  }, []);

  useEffect(() => {
    if (ready) mount();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [ready, mount]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      cb.current(null);
      if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
    },
  }));

  if (!captchaEnabled) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={box} className="flex min-h-[65px] justify-center" />
    </>
  );
});
