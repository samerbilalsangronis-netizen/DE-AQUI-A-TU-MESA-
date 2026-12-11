"use client";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Hoja adaptable: en móvil es un bottom sheet que se cierra deslizando hacia abajo;
 * en escritorio es un panel lateral que entra desde la derecha.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  const desktop = useMediaQuery("(min-width: 768px)");
  const drag = useDragControls();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={cn(
              "absolute flex flex-col bg-ink-2 text-cream shadow-[var(--shadow-float)]",
              desktop
                ? "inset-y-0 right-0 w-[440px] max-w-full"
                : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px]",
              className,
            )}
            initial={desktop ? { x: "100%" } : { y: "100%" }}
            animate={desktop ? { x: 0 } : { y: 0 }}
            exit={desktop ? { x: "100%" } : { y: "100%" }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            drag={desktop ? false : "y"}
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.8 }}
            onDragEnd={onDragEnd}
          >
            <div
              className="flex shrink-0 cursor-grab touch-none flex-col px-5 pb-2 pt-3 active:cursor-grabbing md:pt-5"
              onPointerDown={(e) => !desktop && drag.start(e)}
            >
              {!desktop && <span className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-cream/20" />}
              <div className="flex items-center justify-between gap-3">
                <h2 className="display text-3xl">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="pressable grid h-12 w-12 place-items-center rounded-full bg-cream/5"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
            {footer && (
              <div className="shrink-0 border-t border-line px-5 pt-4" style={{ paddingBottom: "calc(16px + var(--safe-bottom))" }}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
