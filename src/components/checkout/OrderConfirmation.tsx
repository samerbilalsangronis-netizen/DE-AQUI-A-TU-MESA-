"use client";
import { motion } from "framer-motion";
import { Clock, Receipt } from "lucide-react";
import Link from "next/link";
import { AnimatedCheck } from "@/components/orders/AnimatedCheck";
import { Confetti } from "@/components/orders/Confetti";
import { formatPrice } from "@/lib/format";
import { trackingHref } from "@/lib/orders/links";
import type { PlacedOrder } from "@/lib/orders/types";
import type { CheckoutBusiness } from "./Checkout";

/** "¡Tu pedido ya está en cocina!": check animado, confeti sutil y enlace al seguimiento. */
export function OrderConfirmation({ business, order, eta }: { business: CheckoutBusiness; order: PlacedOrder; eta: string }) {
  const t = business.theme;
  const up = (d: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: d, ease: [0.22, 1, 0.36, 1] as const },
  });
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(60% 45% at 50% 30%, color-mix(in oklab, ${t.primary} 22%, transparent), transparent 70%)` }}
      />
      <Confetti colors={[t.primary, t.accent, t.secondary, "#F6F1E7"]} />
      <div className="relative z-10 flex flex-col items-center">
        <AnimatedCheck />
        <motion.h1 {...up(0.55)} className="mt-8 font-display text-[clamp(30px,8vw,44px)] font-extrabold leading-[1.05] tracking-tight">
          ¡Tu pedido ya está en cocina!
        </motion.h1>
        <motion.p {...up(0.65)} className="mt-3 max-w-sm text-muted">
          {business.name} recibió tu pedido. Te avisamos en cada paso.
        </motion.p>
        <motion.div {...up(0.75)} className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
          <div className="rounded-2xl bg-ink-2 p-4 text-left">
            <Receipt className="h-5 w-5 text-brand" />
            <p className="mt-2 text-xs text-muted">Pedido</p>
            <p className="font-extrabold tracking-wide">{order.code}</p>
          </div>
          <div className="rounded-2xl bg-ink-2 p-4 text-left">
            <Clock className="h-5 w-5 text-brand" />
            <p className="mt-2 text-xs text-muted">Llega en</p>
            <p className="font-extrabold">{eta}</p>
          </div>
        </motion.div>
        <motion.p {...up(0.8)} className="mt-4 text-sm text-muted">
          Total <span className="font-bold text-cream">{formatPrice(order.total)}</span>
        </motion.p>
        <motion.div {...up(0.9)} className="mt-8 flex w-full max-w-sm flex-col gap-3">
          <Link
            href={trackingHref(order.code, order.tracking_token)}
            className="pressable inline-flex h-14 items-center justify-center rounded-full bg-brand text-base font-extrabold text-on-brand"
          >
            Seguir mi pedido
          </Link>
          <Link href="/" className="pressable inline-flex h-12 items-center justify-center rounded-full text-sm font-bold text-muted hover:text-cream">
            Volver al inicio
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
