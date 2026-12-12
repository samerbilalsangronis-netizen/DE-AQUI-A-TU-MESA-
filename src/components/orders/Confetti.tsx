"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

/** Confeti sutil: pocas piezas, cae una sola vez. Nada si el usuario pidió menos movimiento. */
export function Confetti({ colors, count = 26 }: { colors: string[]; count?: number }) {
  const reduced = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 340,
        y: 220 + Math.random() * 260,
        r: (Math.random() - 0.5) * 720,
        delay: Math.random() * 0.25,
        w: 6 + Math.random() * 6,
        round: i % 3 === 0,
        color: colors[i % colors.length],
      })),
    [colors, count],
  );
  if (reduced) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-[28%] z-0">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{ width: p.w, height: p.round ? p.w : p.w * 0.45, background: p.color, borderRadius: p.round ? 999 : 2 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: p.x, y: [0, -120 - Math.random() * 80, p.y], opacity: [1, 1, 0], rotate: p.r, scale: 1 }}
          transition={{ duration: 1.9, delay: 0.35 + p.delay, ease: [0.22, 1, 0.36, 1], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
