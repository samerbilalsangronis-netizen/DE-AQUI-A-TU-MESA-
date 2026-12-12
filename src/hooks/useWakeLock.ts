"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Mantiene la pantalla encendida (Wake Lock API). Se vuelve a pedir al regresar a la pestaña. */
export function useWakeLock() {
  // se decide después de montar: en el servidor no hay navigator (evita error de hidratación)
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported("wakeLock" in navigator), []);
  const [active, setActive] = useState(false);
  const want = useRef(false);
  const lock = useRef<WakeLockSentinel | null>(null);

  const acquire = useCallback(async () => {
    if (!supported) return;
    try {
      lock.current = await navigator.wakeLock.request("screen");
      setActive(true);
      lock.current.addEventListener("release", () => setActive(false));
    } catch {
      setActive(false);
    }
  }, [supported]);

  const toggle = useCallback(async () => {
    want.current = !want.current;
    if (want.current) await acquire();
    else {
      await lock.current?.release().catch(() => {});
      lock.current = null;
      setActive(false);
    }
  }, [acquire]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible" && want.current && (!lock.current || lock.current.released)) acquire();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      lock.current?.release().catch(() => {});
    };
  }, [acquire]);

  return { supported, active, toggle };
}
