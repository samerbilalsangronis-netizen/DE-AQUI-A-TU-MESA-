"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, Maximize, Minimize, Sun, SunDim, Volume2, VolumeX, Wifi, WifiOff, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InstallCard } from "@/components/pwa/Install";
import { PushCard } from "@/components/pwa/PushCard";
import { usePush } from "@/components/pwa/usePush";
import { Sheet } from "@/components/ui/Sheet";
import { useWakeLock } from "@/hooks/useWakeLock";
import { parseDbError } from "@/lib/errors";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { audioReady, playAlarm, playTick, unlockAudio } from "@/lib/kitchen/alarm";
import { createKitchenRepo } from "@/lib/kitchen/repo";
import { FINISHED, KITCHEN_COLUMNS, type KitchenOrder } from "@/lib/kitchen/types";
import { notifyLocal } from "@/lib/push/client";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/domain";
import { KitchenTicket, type TicketAction } from "./KitchenTicket";

const ALARM_EVERY_MS = 3500;
const ETA_CHOICES = [10, 15, 20, 30, 45];
const REJECT_REASONS = ["Se nos acabó un producto", "Estamos muy llenos", "Ya vamos a cerrar", "Fuera de nuestra zona", "No pudimos confirmar el pago"];
const SOUND_KEY = "dam-kitchen-sound";

/** Pantalla de cocina (KDS) en tiempo real, pensada para una tablet fija en el local. */
export function Kitchen({ businessId, businessName, avgPrep }: { businessId: string; businessName: string; avgPrep: number }) {
  const repo = useMemo(() => createKitchenRepo(businessId), [businessId]);
  const qc = useQueryClient();
  const key = useMemo(() => ["kitchen", businessId], [businessId]);
  const { data: orders = [], isPending, isError, error, refetch } = useQuery({
    queryKey: key,
    queryFn: () => repo.list(),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const [live, setLive] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [tab, setTab] = useState("new");
  const [showDone, setShowDone] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const [accepting, setAccepting] = useState<KitchenOrder | null>(null);
  const [rejecting, setRejecting] = useState<{ order: KitchenOrder; mode: "reject" | "cancel" } | null>(null);
  const [proof, setProof] = useState<{ code: string; url: string | null } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [audioOk, setAudioOk] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const wake = useWakeLock();
  const push = usePush({ kind: "user" });

  // Tiempo real + reloj para los minutos transcurridos
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(t);
      t = setTimeout(() => qc.invalidateQueries({ queryKey: key }), 150);
    };
    const off = repo.subscribe(refresh, setLive);
    const clock = setInterval(() => setNow(Date.now()), 15_000);
    return () => {
      off();
      clearInterval(clock);
      clearTimeout(t);
    };
  }, [repo, qc, key]);

  // Preferencias y permisos (solo en el navegador)
  useEffect(() => {
    setSoundOn(localStorage.getItem(SOUND_KEY) !== "off");
    setAudioOk(audioReady());
    // cualquier toque en la pantalla habilita el audio
    const unlock = () => unlockAudio().then(setAudioOk);
    document.addEventListener("pointerdown", unlock);
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, []);

  const active = orders.filter((o) => !FINISHED.includes(o.status));
  const finished = orders.filter((o) => FINISHED.includes(o.status)).reverse();
  const pending = active.filter((o) => o.status === "pending");

  // Alarma que se repite mientras haya pedidos nuevos sin atender
  useEffect(() => {
    if (!pending.length || !soundOn || !audioOk) return;
    playAlarm();
    const t = setInterval(playAlarm, ALARM_EVERY_MS);
    return () => clearInterval(t);
  }, [pending.length, soundOn, audioOk]);

  // Título de la pestaña con contador
  useEffect(() => {
    document.title = pending.length ? `(${pending.length}) Pedido nuevo · ${businessName}` : `Cocina · ${businessName}`;
  }, [pending.length, businessName]);

  // Pedido nuevo: vibración + notificación del sistema si la pestaña no está a la vista
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (isPending) return;
    const ids = new Set(pending.map((o) => o.id));
    if (seen.current) {
      const fresh = pending.filter((o) => !seen.current!.has(o.id));
      if (fresh.length) {
        navigator.vibrate?.([300, 120, 300, 120, 300]);
        setTab("new");
        // con Web Push activo el aviso ya llega del servidor; si no, lo muestra esta pestaña
        if (document.visibilityState !== "visible" && push.localNotices) {
          for (const o of fresh) {
            notifyLocal({
              title: `🔔 Nuevo pedido ${o.code}`,
              body: `${o.items.reduce((n, i) => n + i.quantity, 0)} productos · ${formatPrice(o.total)} · ${o.customer_name}`,
              url: "/panel/cocina",
              tag: `order-${o.id}`,
              requireInteraction: true,
            });
          }
        }
      }
    }
    seen.current = ids;
  }, [pending, isPending, push.localNotices]);

  const flash = (text: string, isError = false) => {
    setToast({ text, error: isError });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 3200);
  };

  const run = useCallback(
    async (id: string, fn: () => Promise<void>, ok: string) => {
      setBusy(id);
      try {
        await fn();
        playTick();
        flash(ok);
        await qc.invalidateQueries({ queryKey: key });
      } catch (e) {
        flash(parseDbError(e).message, true);
        navigator.vibrate?.([60, 40, 60]);
      } finally {
        setBusy(null);
      }
    },
    [qc, key],
  );

  const onAction = (o: KitchenOrder, a: TicketAction) => {
    switch (a.type) {
      case "accept":
        return setAccepting(o);
      case "reject":
        return setRejecting({ order: o, mode: "reject" });
      case "cancel":
        return setRejecting({ order: o, mode: "cancel" });
      case "preparing":
        return run(o.id, () => repo.setStatus(o.id, "preparing"), `${o.code} en preparación`);
      case "ready":
        return run(o.id, () => repo.setStatus(o.id, "ready_for_pickup"), `${o.code} listo para retirar`);
      case "verify":
        return run(o.id, () => repo.setPaymentVerified(o.id, a.value), a.value ? "Pago verificado" : "Verificación quitada");
      case "proof":
        if (!o.payment_proof_url) return;
        setProof({ code: o.code, url: null });
        repo.proofUrl(o.payment_proof_url).then((url) => setProof({ code: o.code, url }));
        return;
    }
  };

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    if (next) {
      const ok = await unlockAudio();
      setAudioOk(ok);
      if (ok) playTick();
    }
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const byColumn = (statuses: OrderStatus[]) => active.filter((o) => statuses.includes(o.status));
  const soundBlocked = soundOn && !audioOk;

  return (
    <div className="space-y-4">
      {/* barra de control */}
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="display mr-auto text-[34px] md:text-5xl">Cocina</h1>
        <span
          className={cn(
            "flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold sm:h-auto sm:py-1.5",
            live ? "bg-success/15 text-success" : "bg-danger/15 text-danger",
          )}
        >
          {live ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{live ? "En vivo" : "Reconectando…"}</span>
        </span>
        <ToolButton onClick={toggleSound} active={soundOn && audioOk} label={soundOn ? "Silenciar alarma" : "Activar alarma"}>
          {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </ToolButton>
        {push.state !== "unsupported" && push.state !== "loading" && (
          <ToolButton
            onClick={() => push.state !== "on" && push.enable()}
            active={push.state === "on"}
            label={push.state === "on" ? "Avisos activados" : "Activar avisos con la app cerrada"}
            disabled={push.state === "denied" || push.busy}
          >
            {push.state === "on" ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </ToolButton>
        )}
        {wake.supported && (
          <ToolButton onClick={wake.toggle} active={wake.active} label={wake.active ? "Pantalla siempre encendida" : "Mantener pantalla encendida"}>
            {wake.active ? <Sun className="h-5 w-5" /> : <SunDim className="h-5 w-5" />}
          </ToolButton>
        )}
        <ToolButton onClick={toggleFullscreen} active={fullscreen} label="Pantalla completa" className="hidden sm:grid">
          {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </ToolButton>
      </div>

      <PushCard push={push} title="Activa los avisos de pedidos" text="Te llegan aunque la pantalla esté apagada o la app cerrada." />
      <InstallCard
        storageKey="dam-install-kitchen"
        title="Instala la app en esta tablet"
        text="Abre directo en la cocina y recibe los pedidos con la pantalla apagada."
      />

      <AnimatePresence>
        {(soundBlocked || !soundOn) && (
          <motion.button
            type="button"
            onClick={async () => {
              if (!soundOn) return toggleSound();
              setAudioOk(await unlockAudio());
            }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex w-full items-center gap-3 rounded-2xl bg-warning px-4 py-3 text-left font-bold text-ink"
          >
            <VolumeX className="h-6 w-6 shrink-0" />
            <span className="flex-1">
              {soundOn ? "Toca aquí para activar el sonido de pedidos nuevos" : "La alarma está silenciada. Toca para activarla."}
              <span className="block text-sm font-semibold opacity-75">El navegador no deja sonar nada hasta que alguien toque la pantalla.</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {isError && (
        <div className="flex items-center gap-3 rounded-2xl bg-danger/15 px-4 py-3 text-sm font-semibold text-danger">
          <span className="flex-1">{parseDbError(error).message}</span>
          <button type="button" onClick={() => refetch()} className="rounded-full bg-danger px-4 py-2 text-white">
            Reintentar
          </button>
        </div>
      )}

      {/* pestañas en teléfono */}
      <div role="tablist" className="grid grid-cols-4 gap-1 rounded-2xl bg-ink-2 p-1 lg:hidden">
        {KITCHEN_COLUMNS.map((c) => {
          const n = byColumn(c.statuses).length;
          const on = tab === c.key;
          return (
            <button
              key={c.key}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(c.key)}
              className={cn("relative h-12 rounded-xl text-xs font-bold sm:text-sm", on ? "text-on-brand" : "text-muted")}
            >
              {on && <motion.span layoutId="kds-tab" className="absolute inset-0 rounded-xl bg-brand" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">
                {c.title}
                {n > 0 && (
                  <span className={cn("ml-1 rounded-full px-1.5 tabular-nums", c.key === "new" && !on ? "bg-danger text-white" : "bg-black/15")}>{n}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* tablero */}
      <div className="grid gap-4 lg:grid-cols-4">
        {KITCHEN_COLUMNS.map((c) => {
          const list = byColumn(c.statuses);
          return (
            <section key={c.key} aria-label={c.title} className={cn("min-w-0", tab !== c.key && "hidden lg:block")}>
              <h2 className="mb-3 hidden items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-muted lg:flex">
                {c.title}
                <span className={cn("rounded-full px-2 py-0.5 text-xs tabular-nums", c.key === "new" && list.length ? "bg-danger text-white" : "bg-cream/5")}>
                  {list.length}
                </span>
              </h2>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {list.map((o) => (
                    <KitchenTicket key={o.id} order={o} now={now} avgPrep={avgPrep} busy={busy === o.id} onAction={(a) => onAction(o, a)} />
                  ))}
                </AnimatePresence>
                {!list.length && !isPending && (
                  <p className="rounded-[22px] border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
                    {c.key === "new" ? "Sin pedidos nuevos. Te avisamos con sonido." : "Nada por aquí."}
                  </p>
                )}
                {isPending && c.key === "new" && <div className="h-48 animate-pulse rounded-[22px] bg-ink-2" />}
              </div>
            </section>
          );
        })}
      </div>

      {/* terminados */}
      {finished.length > 0 && (
        <section className="pt-4">
          <button type="button" onClick={() => setShowDone((v) => !v)} className="text-sm font-bold text-muted hover:text-cream">
            {showDone ? "Ocultar" : "Ver"} terminados hoy ({finished.length})
          </button>
          {showDone && (
            <ul className="mt-3 divide-y divide-line rounded-2xl bg-ink-2">
              {finished.map((o) => (
                <li key={o.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="w-20 font-extrabold">{o.code}</span>
                  <span className="min-w-0 flex-1 truncate text-muted">
                    {o.customer_name} · {o.items.reduce((s, i) => s + i.quantity, 0)} prod.
                    {o.cancel_reason ? ` · ${o.cancel_reason}` : ""}
                  </span>
                  <span className="tabular-nums">{formatPrice(o.total)}</span>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", o.status === "delivered" ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>
                    {ORDER_STATUS_LABEL[o.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* aceptar: tiempo estimado */}
      <Sheet open={!!accepting} onClose={() => setAccepting(null)} title={`Aceptar ${accepting?.code ?? ""}`}>
        <p className="text-muted">¿En cuánto tiempo estará listo?</p>
        <div className="mt-4 grid grid-cols-3 gap-2 pb-4">
          {ETA_CHOICES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                const o = accepting!;
                setAccepting(null);
                run(o.id, () => repo.setStatus(o.id, "accepted", { eta: m }), `${o.code} aceptado · ${m} min`);
              }}
              className={cn(
                "pressable h-20 rounded-2xl text-2xl font-extrabold",
                m === avgPrep || (!ETA_CHOICES.includes(avgPrep) && m === 15) ? "bg-success text-ink" : "bg-cream/5",
              )}
            >
              {m}
              <span className="block text-xs font-bold opacity-70">min</span>
            </button>
          ))}
        </div>
      </Sheet>

      {/* rechazar / cancelar: motivo */}
      <ReasonSheet
        target={rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => {
          const r = rejecting!;
          setRejecting(null);
          run(
            r.order.id,
            () => repo.setStatus(r.order.id, r.mode === "reject" ? "rejected" : "cancelled", { reason }),
            `${r.order.code} ${r.mode === "reject" ? "rechazado" : "cancelado"}`,
          );
        }}
      />

      {/* comprobante ampliado */}
      <AnimatePresence>
        {proof && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-black/92"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProof(null)}
            role="dialog"
            aria-label={`Comprobante de ${proof.code}`}
          >
            <div className="flex items-center justify-between p-4 text-white">
              <p className="font-extrabold">Comprobante · {proof.code}</p>
              <button type="button" aria-label="Cerrar" className="grid h-12 w-12 place-items-center rounded-full bg-white/10">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="grid flex-1 place-items-center overflow-auto p-4">
              {proof.url ? (
                proof.url.includes(".pdf") ? (
                  <a href={proof.url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-6 py-3 font-bold text-ink">
                    Abrir PDF
                  </a>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={proof.url} alt="Comprobante de pago" className="max-h-full max-w-full rounded-xl object-contain" />
                )
              ) : (
                <p className="text-white/70">Cargando…</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* aviso de acciones */}
      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn(
              "fixed inset-x-4 bottom-[calc(16px+var(--safe-bottom))] z-[70] mx-auto max-w-md rounded-2xl px-5 py-4 text-center font-bold shadow-[var(--shadow-float)]",
              toast.error ? "bg-danger text-white" : "bg-cream text-ink",
            )}
          >
            {toast.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToolButton({
  children,
  onClick,
  active,
  label,
  disabled,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "pressable grid h-11 w-11 place-items-center rounded-full transition-colors sm:h-12 sm:w-12",
        active ? "bg-brand text-on-brand" : "bg-cream/5 text-muted hover:text-cream",
        className,
      )}
    >
      {children}
    </button>
  );
}

function ReasonSheet({
  target,
  onClose,
  onConfirm,
}: {
  target: { order: KitchenOrder; mode: "reject" | "cancel" } | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  useEffect(() => setReason(""), [target]);
  const verb = target?.mode === "cancel" ? "Cancelar" : "Rechazar";
  return (
    <Sheet open={!!target} onClose={onClose} title={`${verb} ${target?.order.code ?? ""}`}>
      <p className="text-muted">El cliente verá el motivo en su seguimiento.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {REJECT_REASONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setReason(r)}
            className={cn("pressable rounded-full px-4 py-2.5 text-sm font-bold", reason === r ? "bg-brand text-on-brand" : "bg-cream/5")}
          >
            {r}
          </button>
        ))}
      </div>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        maxLength={300}
        placeholder="O escribe el motivo"
        className="mt-4 w-full resize-none rounded-2xl border border-line bg-ink px-4 py-3 outline-none focus:border-brand"
      />
      <div className="grid gap-2 pb-4 pt-4">
        <button
          type="button"
          disabled={!reason.trim()}
          onClick={() => onConfirm(reason.trim())}
          className="pressable h-14 rounded-2xl bg-danger text-base font-extrabold text-white disabled:opacity-40"
        >
          {verb} pedido
        </button>
        <button type="button" onClick={onClose} className="pressable h-12 rounded-2xl bg-cream/5 font-bold">
          Volver
        </button>
      </div>
    </Sheet>
  );
}
