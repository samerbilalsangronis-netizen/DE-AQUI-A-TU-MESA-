"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Plus, Share, Smartphone, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { isIOS, isStandalone, registerServiceWorker } from "@/lib/push/client";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// El evento de Android llega una sola vez, apenas carga la página: se guarda aquí
let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Registra el service worker y escucha la invitación a instalar. Va una vez en el layout raíz. */
export function PwaSetup() {
  useEffect(() => {
    // en desarrollo el SW estorba (caché de archivos que cambian a cada rato)
    if (process.env.NODE_ENV === "production") registerServiceWorker();
    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferred = e as BeforeInstallPromptEvent;
      emit();
    };
    const onInstalled = () => {
      installed = true;
      deferred = null;
      emit();
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return null;
}

export type InstallPlatform = "installed" | "android" | "ios" | "other";

/** Cómo se puede instalar en este teléfono */
export function useInstall() {
  const snap = useSyncExternalStore(
    subscribe,
    () => (installed || isStandalone() ? "installed" : deferred ? "android" : isIOS() ? "ios" : "other") as InstallPlatform,
    () => "other" as InstallPlatform,
  );
  const prompt = async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    if (outcome === "accepted") installed = true;
    emit();
    return outcome === "accepted";
  };
  return { platform: snap, prompt };
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-extrabold text-on-brand">{n}</span>
      <span className="pt-1">{children}</span>
    </li>
  );
}

/** Guía paso a paso (iPhone y Android sin botón automático) */
export function InstallGuideSheet({ open, onClose, reason }: { open: boolean; onClose: () => void; reason?: string }) {
  const { platform, prompt } = useInstall();
  return (
    <Sheet open={open} onClose={onClose} title="Instala la app">
      {reason && <p className="mb-4 rounded-2xl bg-warning/10 px-4 py-3 text-sm font-semibold text-warning">{reason}</p>}
      {platform === "installed" ? (
        <p className="pb-6 text-muted">¡Listo! Ya la tienes instalada. Ábrela desde el ícono en tu pantalla de inicio.</p>
      ) : platform === "android" ? (
        <div className="pb-6">
          <p className="text-muted">Queda como una app más: abre al instante, ocupa poco y te llegan los avisos.</p>
          <button
            type="button"
            onClick={async () => (await prompt()) && onClose()}
            className="pressable mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-lg font-extrabold text-on-brand"
          >
            <Download className="h-5 w-5" /> Instalar
          </button>
        </div>
      ) : platform === "ios" ? (
        <ol className="space-y-4 pb-6">
          <Step n={1}>
            Abre esta página en <b>Safari</b>.
          </Step>
          <Step n={2}>
            Toca <b>Compartir</b> <Share className="inline h-4 w-4 align-[-2px]" /> en la barra de abajo.
          </Step>
          <Step n={3}>
            Elige <b>Agregar a inicio</b> <Plus className="inline h-4 w-4 rounded border border-current align-[-2px]" /> y toca <b>Agregar</b>.
          </Step>
          <Step n={4}>Abre la app desde el ícono nuevo. En iPhone los avisos solo funcionan así (iOS 16.4 o más nuevo).</Step>
        </ol>
      ) : (
        <ol className="space-y-4 pb-6">
          <Step n={1}>
            Abre el menú del navegador <b>⋮</b> (arriba a la derecha en Chrome).
          </Step>
          <Step n={2}>
            Toca <b>Agregar a pantalla de inicio</b> o <b>Instalar app</b>.
          </Step>
          <Step n={3}>Confirma. La app queda con su ícono junto a las demás.</Step>
        </ol>
      )}
    </Sheet>
  );
}

/**
 * Tarjeta "Instala la app". `storageKey` la vuelve descartable (se recuerda en el teléfono).
 * No aparece si ya está instalada.
 */
export function InstallCard({ title, text, storageKey, className }: { title: string; text: string; storageKey?: string; className?: string }) {
  const { platform, prompt } = useInstall();
  const [hidden, setHidden] = useState(true);
  const [guide, setGuide] = useState(false);
  useEffect(() => setHidden(!!storageKey && localStorage.getItem(storageKey) === "1"), [storageKey]);
  const show = platform !== "installed" && !hidden;
  return (
    <>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={cn("overflow-hidden", className)}
          >
            <div className="flex items-center gap-3 rounded-[22px] border border-line bg-ink-2 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">
                <Smartphone className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold leading-tight">{title}</p>
                <p className="text-sm text-muted">{text}</p>
              </div>
              <button
                type="button"
                onClick={async () => (platform === "android" ? prompt() : setGuide(true))}
                className="pressable h-11 shrink-0 rounded-full bg-brand px-4 text-sm font-extrabold text-on-brand"
              >
                {platform === "android" ? "Instalar" : "Cómo"}
              </button>
              {storageKey && (
                <button
                  type="button"
                  aria-label="Ocultar"
                  onClick={() => {
                    localStorage.setItem(storageKey, "1");
                    setHidden(true);
                  }}
                  className="grid h-11 w-8 shrink-0 place-items-center text-muted hover:text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <InstallGuideSheet open={guide} onClose={() => setGuide(false)} />
    </>
  );
}
