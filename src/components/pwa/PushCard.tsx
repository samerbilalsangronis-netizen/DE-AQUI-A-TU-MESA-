"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InstallGuideSheet } from "./Install";
import type { usePush } from "./usePush";

type Push = ReturnType<typeof usePush>;

const DENIED_HELP =
  "Bloqueaste los avisos. Para activarlos: toca el candado o los tres puntos del navegador → Configuración del sitio → Notificaciones → Permitir.";

/**
 * Invitación a activar los avisos. Se oculta cuando ya están activos.
 * Si el teléfono es un iPhone sin la app instalada, explica cómo instalarla primero.
 */
export function PushCard({
  push,
  title,
  text,
  className,
  compact,
}: {
  push: Push;
  title: string;
  text: string;
  className?: string;
  compact?: boolean;
}) {
  const [guide, setGuide] = useState(false);
  const [justOn, setJustOn] = useState(false);
  const visible = push.state !== "loading" && push.state !== "unsupported" && (push.state !== "on" || justOn);
  const onClick = async () => {
    if (push.state === "needs-install") return setGuide(true);
    const s = await push.enable();
    if (s === "needs-install") setGuide(true);
    if (s === "on") {
      setJustOn(true);
      setTimeout(() => setJustOn(false), 2500);
    }
  };
  return (
    <>
      <AnimatePresence initial={false}>
        {visible && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={cn("overflow-hidden", className)}
          >
            <div
              className={cn(
                "flex items-center gap-3 rounded-[22px] p-4",
                push.state === "on" ? "bg-success/15 text-success" : push.state === "denied" ? "bg-danger/10" : "bg-brand/12 ring-1 ring-brand/30",
              )}
            >
              <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", push.state === "on" ? "bg-success/20" : "bg-brand text-on-brand")}>
                {push.state === "on" ? <Check className="h-6 w-6" /> : <BellRing className="h-6 w-6" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold leading-tight">{push.state === "on" ? "Avisos activados" : title}</p>
                {!compact || push.state === "denied" ? (
                  <p className={cn("text-sm", push.state === "on" ? "" : "text-muted")}>
                    {push.state === "denied"
                      ? DENIED_HELP
                      : push.state === "needs-install"
                        ? "En iPhone primero hay que instalar la app en la pantalla de inicio."
                        : push.state === "on"
                          ? "Te avisaremos aunque tengas la app cerrada."
                          : text}
                  </p>
                ) : null}
                {push.error && <p className="text-sm font-semibold text-danger">{push.error}</p>}
              </div>
              {push.state !== "on" && push.state !== "denied" && (
                <button
                  type="button"
                  onClick={onClick}
                  disabled={push.busy}
                  className="pressable h-11 shrink-0 rounded-full bg-brand px-4 text-sm font-extrabold text-on-brand disabled:opacity-60"
                >
                  {push.state === "needs-install" ? "Cómo" : push.busy ? "…" : "Activar"}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <InstallGuideSheet open={guide} onClose={() => setGuide(false)} reason="Para recibir avisos en iPhone, instala la app y ábrela desde el ícono." />
    </>
  );
}
