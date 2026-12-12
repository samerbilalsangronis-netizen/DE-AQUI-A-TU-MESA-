"use client";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useRef, useState } from "react";

const THRESHOLD = 72;

/** Deslizar hacia abajo (estando arriba del todo) para actualizar. */
export function PullToRefresh({ onRefresh, children }: { onRefresh: () => Promise<unknown>; children: React.ReactNode }) {
  const pull = useMotionValue(0);
  const start = useRef<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const rotate = useTransform(pull, [0, THRESHOLD], [0, 270]);
  const opacity = useTransform(pull, [0, 24, THRESHOLD], [0, 0.6, 1]);

  const end = async () => {
    if (start.current === null) return;
    start.current = null;
    if (pull.get() >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      navigator.vibrate?.(10);
      animate(pull, THRESHOLD * 0.75, { duration: 0.15 });
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }
    animate(pull, 0, { type: "spring", stiffness: 400, damping: 36 });
  };

  return (
    <div
      onTouchStart={(e) => {
        start.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
      }}
      onTouchMove={(e) => {
        if (start.current === null || refreshing) return;
        const d = e.touches[0].clientY - start.current;
        pull.set(d > 0 ? Math.min(THRESHOLD * 1.4, d * 0.5) : 0);
      }}
      onTouchEnd={end}
      onTouchCancel={end}
    >
      <motion.div style={{ height: pull, opacity }} className="flex items-end justify-center overflow-hidden" aria-hidden={!refreshing}>
        <motion.span style={{ rotate }} className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-ink-2 text-terracotta">
          <RefreshCw className={refreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
        </motion.span>
      </motion.div>
      {children}
    </div>
  );
}
