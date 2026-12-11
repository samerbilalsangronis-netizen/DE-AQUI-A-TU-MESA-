"use client";
import { useEffect, useState } from "react";

/**
 * "low" en teléfonos de gama baja/media: menos ingredientes flotantes, sin desenfoque
 * y sin parallax por giroscopio. Combina núcleos/memoria con una medición de FPS.
 */
export function useDeviceTier(): "high" | "low" {
  const [tier, setTier] = useState<"high" | "low">("high");
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3) {
      setTier("low");
      return;
    }
    let frames = 0;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      frames++;
      if (t - start < 1500) raf = requestAnimationFrame(tick);
      else if ((frames * 1000) / (t - start) < 45) setTier("low");
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return tier;
}
