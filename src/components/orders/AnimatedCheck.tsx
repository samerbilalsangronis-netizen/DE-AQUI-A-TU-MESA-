"use client";
import { motion } from "framer-motion";

/** Check que se dibuja dentro de un círculo que "late" una vez */
export function AnimatedCheck({ size = 112 }: { size?: number }) {
  return (
    <motion.div
      className="relative grid place-items-center rounded-full bg-brand text-on-brand"
      style={{ width: size, height: size, boxShadow: "0 0 0 10px color-mix(in oklab, var(--brand-primary) 18%, transparent)" }}
      initial={{ scale: 0.3, opacity: 0 }}
      animate={{ scale: [0.3, 1.12, 1], opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <svg viewBox="0 0 52 52" width={size * 0.5} height={size * 0.5} fill="none" aria-hidden>
        <motion.path
          d="M14 27 l8 8 l17 -18"
          stroke="currentColor"
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.35, ease: "easeOut" }}
        />
      </svg>
    </motion.div>
  );
}
