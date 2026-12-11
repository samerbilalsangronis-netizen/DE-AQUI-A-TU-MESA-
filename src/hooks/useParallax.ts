"use client";
import { useMotionValue, useSpring, type MotionValue } from "framer-motion";
import { useEffect } from "react";

/**
 * Valores -1…1 según el mouse (escritorio) o el giroscopio (móvil).
 * En iOS el giroscopio requiere permiso: se pide en el primer toque.
 */
export function useParallax(enabled: boolean): { x: MotionValue<number>; y: MotionValue<number> } {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 80, damping: 20 });
  const y = useSpring(rawY, { stiffness: 80, damping: 20 });

  useEffect(() => {
    if (!enabled) return;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      rawX.set(Math.max(-1, Math.min(1, e.gamma / 25)));
      rawY.set(Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    };
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    const askIOS = () => {
      DOE?.requestPermission?.()
        .then((r) => r === "granted" && window.addEventListener("deviceorientation", onOrientation))
        .catch(() => {});
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    if (DOE?.requestPermission) window.addEventListener("touchend", askIOS, { once: true });
    else window.addEventListener("deviceorientation", onOrientation);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrientation);
      window.removeEventListener("touchend", askIOS);
    };
  }, [enabled, rawX, rawY]);

  return { x, y };
}
