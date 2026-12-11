/** Tokens de animación compartidos (Framer Motion). Solo transform y opacity. */
import type { Transition, Variants } from "framer-motion";

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const DURATION = { fast: 0.2, base: 0.35, slow: 0.6 } as const;

export const SPRING = {
  snappy: { type: "spring", stiffness: 520, damping: 34, mass: 0.8 } satisfies Transition,
  soft: { type: "spring", stiffness: 260, damping: 28 } satisfies Transition,
  bouncy: { type: "spring", stiffness: 600, damping: 18 } satisfies Transition,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT_EXPO } },
};

export const stagger = (step = 0.05, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});
