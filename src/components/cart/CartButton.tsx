"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { cartCount, cartSubtotal, useCart } from "@/stores/cart";

/** El store se hidrata desde localStorage: evitamos desajustes con el HTML del servidor. */
function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

/** Pastilla "Mi pedido" de la barra superior; rebota al agregar. */
export function CartPill({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const { items, bump, open } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  return (
    <motion.button
      type="button"
      onClick={open}
      key={bump}
      initial={bump ? { scale: 1.18 } : false}
      animate={{ scale: 1 }}
      transition={SPRING.bouncy}
      className={cn("pressable inline-flex h-11 items-center gap-2 rounded-full pl-4 pr-1.5 text-sm font-extrabold", className)}
      style={style}
      aria-label={`Mi pedido, ${count} productos`}
    >
      Mi pedido
      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-black/20 px-2 tabular-nums">{count}</span>
    </motion.button>
  );
}

/** Botón flotante (móvil) que aparece con el primer producto. */
export function FloatingCartButton() {
  const { items, bump, open, isOpen } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  return (
    <AnimatePresence>
      {count > 0 && !isOpen && (
        <motion.button
          type="button"
          onClick={open}
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={SPRING.soft}
          className="fixed inset-x-4 z-40 flex h-14 items-center justify-between rounded-full bg-terracotta px-5 font-extrabold text-ink shadow-[var(--shadow-float)] md:hidden"
          style={{ bottom: "calc(var(--bottom-nav-h) + var(--safe-bottom) + 10px)" }}
        >
          <span className="flex items-center gap-3">
            <motion.span key={bump} initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={SPRING.bouncy} className="relative">
              <ShoppingBag className="h-6 w-6" />
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] text-cream">{count}</span>
            </motion.span>
            Ver pedido
          </span>
          <span>{formatPrice(cartSubtotal(items))}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
