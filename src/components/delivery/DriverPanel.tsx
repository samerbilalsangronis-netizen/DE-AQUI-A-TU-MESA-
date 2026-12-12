"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, Bike, Camera, Power, Sun, SunDim, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InstallCard } from "@/components/pwa/Install";
import { PushCard } from "@/components/pwa/PushCard";
import { usePush } from "@/components/pwa/usePush";
import { Sheet } from "@/components/ui/Sheet";
import { useWakeLock } from "@/hooks/useWakeLock";
import { createDriverRepo, presenceEvery } from "@/lib/delivery/repo";
import type { DriverOrder } from "@/lib/delivery/types";
import { parseDbError } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { audioReady, playDriverAlarm, playTick, unlockAudio } from "@/lib/kitchen/alarm";
import { notifyLocal } from "@/lib/push/client";
import { cn } from "@/lib/utils";
import { ActiveCard, AvailableCard, minsSince, waitingSince } from "./DriverCards";
import { DriverEarningsView } from "./DriverEarnings";

const ALARM_EVERY_MS = 6000;
const GONE_MS = 2200;
const SOUND_KEY = "dam-driver-sound";
const RELEASE_REASONS = ["Se me espichó un caucho", "Se me accidentó la moto", "El negocio tarda mucho", "Tengo una emergencia"];

type Tab = "available" | "active" | "earnings";

/** Panel personal del repartidor: disponibilidad, pedidos para tomar, entregas en curso y ganancias. */
export function DriverPanel({ driverId, driverName }: { driverId: string; driverName: string }) {
  const repo = useMemo(() => createDriverRepo(driverId), [driverId]);
  const qc = useQueryClient();
  const key = useMemo(() => ["driver", driverId], [driverId]);
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: key,
    queryFn: () => repo.snapshot(),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  const online = data?.online ?? false;
  const available = useMemo(() => data?.available ?? [], [data]);
  const active = useMemo(() => data?.active ?? [], [data]);
  const timeout = data?.dispatchTimeout ?? 3;

  const [tab, setTab] = useState<Tab>("available");
  const [live, setLive] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const [gone, setGone] = useState<Record<string, DriverOrder>>({});
  const [releasing, setReleasing] = useState<DriverOrder | null>(null);
  const [delivering, setDelivering] = useState<DriverOrder | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [audioOk, setAudioOk] = useState(false);
  const [acked, setAcked] = useState<Set<string>>(() => new Set());
  const wake = useWakeLock();
  const push = usePush({ kind: "user" });
  const localNotices = useRef(push.localNotices);
  localNotices.current = push.localNotices;

  const refresh = useCallback(() => qc.invalidateQueries({ queryKey: ["driver"] }), [qc]);

  // tiempo real + reloj
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const debounced = () => {
      clearTimeout(t);
      t = setTimeout(refresh, 150);
    };
    const off = repo.subscribe(debounced, setLive);
    const clock = setInterval(() => setNow(Date.now()), 15_000);
    return () => {
      off();
      clearInterval(clock);
      clearTimeout(t);
    };
  }, [repo, refresh]);

  // latido mientras está disponible (last_seen_at)
  useEffect(() => {
    if (!online) return;
    repo.heartbeat();
    const t = setInterval(() => repo.heartbeat(), presenceEvery());
    return () => clearInterval(t);
  }, [online, repo]);

  useEffect(() => {
    setSoundOn(localStorage.getItem(SOUND_KEY) !== "off");
    setAudioOk(audioReady());
    const unlock = () => unlockAudio().then(setAudioOk);
    document.addEventListener("pointerdown", unlock);
    return () => document.removeEventListener("pointerdown", unlock);
  }, []);

  const flash = useCallback((text: string, isError = false) => {
    setToast({ text, error: isError });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 3400);
  }, []);

  // Cambios entre una lectura y otra: pedidos nuevos, tomados por otro, cancelados por el negocio
  const prev = useRef<{ available: DriverOrder[]; active: DriverOrder[] } | null>(null);
  const takenByMe = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!data) return;
    const before = prev.current;
    prev.current = { available: data.available, active: data.active };
    if (!before) return;
    const nowIds = new Set(data.available.map((o) => o.id));
    const activeIds = new Set(data.active.map((o) => o.id));
    // tomados por otro repartidor: se muestran un instante con el aviso
    const vanished = before.available.filter((o) => !nowIds.has(o.id) && !activeIds.has(o.id) && !takenByMe.current.has(o.id));
    if (vanished.length) {
      setGone((g) => ({ ...g, ...Object.fromEntries(vanished.map((o) => [o.id, o])) }));
      setTimeout(() => setGone((g) => Object.fromEntries(Object.entries(g).filter(([id]) => !vanished.some((v) => v.id === id)))), GONE_MS);
    }
    // nuevos
    const oldIds = new Set(before.available.map((o) => o.id));
    const fresh = data.available.filter((o) => !oldIds.has(o.id));
    if (fresh.length && data.online) {
      navigator.vibrate?.([400, 150, 400]);
      // con Web Push activo el aviso ya llega del servidor; si no, lo muestra esta pestaña
      if (document.visibilityState !== "visible" && localNotices.current) {
        for (const o of fresh) {
          notifyLocal({
            title: `🛵 Pedido disponible en ${o.business.name}`,
            body: `→ ${o.zone_name ?? "Sin zona"} · Ganas ${formatPrice(o.earning)}`,
            url: "/delivery",
            tag: `dispatch-${o.id}`,
            requireInteraction: true,
          });
        }
      }
    }
    // el negocio canceló una de mis entregas
    for (const o of before.active) {
      const t = data.today.find((x) => x.id === o.id);
      if (t && (t.status === "cancelled" || t.status === "rejected")) {
        flash(`${o.business.name} canceló ${o.code}${t.cancel_reason ? `: ${t.cancel_reason}` : ""}`, true);
        navigator.vibrate?.([200, 100, 200]);
      }
    }
  }, [data, flash]);

  // Alerta repetida: pedidos disponibles que aún no vi; y vuelve a sonar si nadie lo toma en X minutos
  const unseen = online ? available.filter((o) => !acked.has(o.id) || minsSince(waitingSince(o), now) === timeout) : [];
  const ringing = unseen.length > 0 && soundOn && audioOk;
  useEffect(() => {
    if (!ringing) return;
    playDriverAlarm();
    const t = setInterval(playDriverAlarm, ALARM_EVERY_MS);
    return () => clearInterval(t);
  }, [ringing]);
  // ver la lista = enterado (deja de sonar hasta que llegue otro o se cumpla el tiempo)
  const ack = () => setAcked(new Set(available.map((o) => o.id)));

  useEffect(() => {
    document.title = online && available.length ? `(${available.length}) Pedidos disponibles` : "Repartidor · De Aquí a Tu Mesa";
  }, [online, available.length]);

  const run = useCallback(
    async (id: string, fn: () => Promise<void>, ok: string | null) => {
      setBusy(id);
      try {
        await fn();
        playTick();
        if (ok) flash(ok);
        await refresh();
        return true;
      } catch (e) {
        const err = parseDbError(e);
        flash(err.code === "DAM_ORDER_TAKEN" ? "Lo tomó otro repartidor" : err.message, true);
        navigator.vibrate?.([60, 40, 60]);
        await refresh();
        return false;
      } finally {
        setBusy(null);
      }
    },
    [flash, refresh],
  );

  const accept = async (o: DriverOrder) => {
    takenByMe.current.add(o.id);
    const ok = await run(o.id, () => repo.accept(o.id), `¡${o.code} es tuyo! Ve a ${o.business.name}`);
    if (ok) setTab("active");
    else takenByMe.current.delete(o.id);
  };

  const toggleOnline = async () => {
    await unlockAudio().then(setAudioOk);
    const next = !online;
    if (!next && active.length) flash("Seguirás viendo tus entregas en curso, pero no recibirás pedidos nuevos");
    await run("online", () => repo.setOnline(next), next ? "Estás disponible. Te avisamos con sonido." : "Ya no estás disponible");
  };

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    if (next) {
      const ok = await unlockAudio();
      setAudioOk(ok);
      if (ok) playDriverAlarm(0.5);
    }
  };

  const listed = [...available, ...Object.values(gone).filter((g) => !available.some((a) => a.id === g.id))].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  const TABS: { key: Tab; label: string; n?: number }[] = [
    { key: "available", label: "Disponibles", n: online ? available.length : undefined },
    { key: "active", label: "En curso", n: active.length },
    { key: "earnings", label: "Ganancias" },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="display mr-auto text-[34px] md:text-5xl">Hola, {driverName.split(" ")[0]}</h1>
        <span
          className={cn("grid h-11 w-11 place-items-center rounded-full", live ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}
          title={live ? "En vivo" : "Reconectando…"}
          aria-label={live ? "En vivo" : "Reconectando"}
        >
          {live ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
        </span>
        <IconToggle onClick={toggleSound} active={soundOn && audioOk} label={soundOn ? "Silenciar alerta" : "Activar alerta"}>
          {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </IconToggle>
        {push.state !== "unsupported" && push.state !== "loading" && (
          <IconToggle
            onClick={() => push.state !== "on" && push.enable()}
            active={push.state === "on"}
            disabled={push.state === "denied" || push.busy}
            label={push.state === "on" ? "Avisos activados" : "Activar avisos con la app cerrada"}
          >
            {push.state === "on" ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </IconToggle>
        )}
        {wake.supported && (
          <IconToggle onClick={wake.toggle} active={wake.active} label={wake.active ? "Pantalla siempre encendida" : "Mantener pantalla encendida"}>
            {wake.active ? <Sun className="h-5 w-5" /> : <SunDim className="h-5 w-5" />}
          </IconToggle>
        )}
      </div>

      {/* interruptor grande de disponibilidad */}
      <button
        type="button"
        onClick={toggleOnline}
        disabled={busy === "online" || isPending}
        aria-pressed={online}
        className={cn(
          "pressable relative flex w-full items-center gap-4 overflow-hidden rounded-[26px] p-5 text-left transition-colors",
          online ? "bg-success text-ink" : "bg-ink-2 text-cream ring-1 ring-line",
        )}
      >
        <span className={cn("relative grid h-14 w-14 shrink-0 place-items-center rounded-full", online ? "bg-ink/15" : "bg-cream/8")}>
          {online && <span className="absolute inset-0 animate-ping rounded-full bg-ink/15" />}
          {online ? <Bike className="relative h-7 w-7" /> : <Power className="h-7 w-7" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-2xl font-extrabold leading-tight">{online ? "Estoy disponible" : "No disponible"}</span>
          <span className={cn("block text-sm font-semibold", online ? "opacity-75" : "text-muted")}>
            {online ? "Te avisamos con sonido cuando haya un pedido. Toca para pausar." : "Toca para empezar a recibir pedidos."}
          </span>
        </span>
        <span className={cn("relative h-8 w-14 shrink-0 rounded-full", online ? "bg-ink/25" : "bg-cream/15")}>
          <motion.span layout className={cn("absolute top-1 h-6 w-6 rounded-full", online ? "right-1 bg-ink" : "left-1 bg-cream")} />
        </span>
      </button>

      <PushCard push={push} title="Activa los avisos" text="Te llegan los pedidos disponibles aunque tengas la app cerrada." />
      <InstallCard storageKey="dam-install-driver" title="Instala la app" text="Ábrela con un toque desde tu pantalla de inicio." />

      {soundOn && !audioOk && online && (
        <button
          type="button"
          onClick={async () => setAudioOk(await unlockAudio())}
          className="flex w-full items-center gap-3 rounded-2xl bg-warning px-4 py-3 text-left font-bold text-ink"
        >
          <VolumeX className="h-6 w-6 shrink-0" /> Toca aquí para activar el sonido de pedidos
        </button>
      )}

      {isError && (
        <div className="flex items-center gap-3 rounded-2xl bg-danger/15 px-4 py-3 text-sm font-semibold text-danger">
          <span className="flex-1">{parseDbError(error).message}</span>
          <button type="button" onClick={() => refetch()} className="rounded-full bg-danger px-4 py-2 text-white">
            Reintentar
          </button>
        </div>
      )}

      <div role="tablist" className="sticky top-[calc(64px+var(--safe-top))] z-20 grid grid-cols-3 gap-1 rounded-2xl bg-ink-2 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {TABS.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={on}
              onClick={() => {
                setTab(t.key);
                if (t.key === "available") ack();
              }}
              className={cn("relative h-12 rounded-xl text-sm font-bold", on ? "text-on-brand" : "text-muted")}
            >
              {on && <motion.span layoutId="driver-tab" className="absolute inset-0 rounded-xl bg-brand" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">
                {t.label}
                {t.n != null && t.n > 0 && (
                  <span className={cn("ml-1 rounded-full px-1.5 tabular-nums", t.key === "available" && !on ? "bg-danger text-white" : "bg-black/15")}>{t.n}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "available" && (
        <section aria-label="Pedidos disponibles" className="space-y-3" onPointerDown={ack}>
          {!online ? (
            <Empty title="Estás en pausa" text="Ponte disponible para ver los pedidos y recibir la alerta." />
          ) : isPending ? (
            <div className="h-48 animate-pulse rounded-[22px] bg-ink-2" />
          ) : (
            <AnimatePresence mode="popLayout">
              {listed.map((o) => (
                <AvailableCard key={o.id} o={o} now={now} timeout={timeout} busy={busy === o.id} gone={!!gone[o.id]} onAccept={() => accept(o)} />
              ))}
              {!listed.length && (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Empty title="Sin pedidos por ahora" text="Cuando un negocio acepte un pedido te sonará la alerta. El primero que lo acepta, se lo lleva." />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </section>
      )}

      {tab === "active" && (
        <section aria-label="Entregas en curso" className="space-y-3">
          <AnimatePresence mode="popLayout">
            {active.map((o) => (
              <ActiveCard
                key={o.id}
                o={o}
                now={now}
                busy={busy === o.id}
                driverName={driverName}
                onPickedUp={() => run(o.id, () => repo.setStatus(o.id, "picked_up"), `${o.code} recogido. ¡Buen viaje!`)}
                onDelivered={() => setDelivering(o)}
                onRelease={() => setReleasing(o)}
              />
            ))}
          </AnimatePresence>
          {!active.length && <Empty title="No tienes entregas en curso" text="Acepta un pedido en «Disponibles» y aparecerá aquí con la ruta y los datos del cliente." />}
        </section>
      )}

      {tab === "earnings" && <DriverEarningsView repo={repo} today={data?.today ?? []} />}

      {/* devolver un pedido */}
      <ReleaseSheet
        order={releasing}
        onClose={() => setReleasing(null)}
        onConfirm={(reason) => {
          const o = releasing!;
          setReleasing(null);
          takenByMe.current.add(o.id); // no mostrar "lo tomó otro" al devolverlo
          run(o.id, () => repo.release(o.id, reason), `${o.code} devuelto: queda disponible para otro repartidor`).then(() => setTab("available"));
        }}
      />

      {/* confirmar entrega (foto opcional) */}
      <DeliverSheet
        order={delivering}
        onClose={() => setDelivering(null)}
        onConfirm={async (photo) => {
          const o = delivering!;
          setDelivering(null);
          const ok = await run(o.id, () => repo.setStatus(o.id, "delivered"), `${o.code} entregado. +${formatPrice(o.earning)}`);
          if (ok && photo) {
            repo.uploadPhoto(o.id, photo).catch((e) => flash(`La foto no se pudo guardar: ${parseDbError(e).message}`, true));
          }
        }}
      />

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

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[22px] border border-dashed border-line px-6 py-12 text-center">
      <p className="text-lg font-extrabold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>
    </div>
  );
}

function IconToggle({
  children,
  onClick,
  active,
  label,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  label: string;
  disabled?: boolean;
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
        "pressable grid h-11 w-11 place-items-center rounded-full transition-colors",
        active ? "bg-brand text-on-brand" : "bg-cream/5 text-muted hover:text-cream",
      )}
    >
      {children}
    </button>
  );
}

function ReleaseSheet({ order, onClose, onConfirm }: { order: DriverOrder | null; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  useEffect(() => setReason(""), [order]);
  return (
    <Sheet open={!!order} onClose={onClose} title={`Devolver ${order?.code ?? ""}`}>
      <p className="text-muted">El pedido vuelve a quedar disponible y les suena a los demás repartidores.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {RELEASE_REASONS.map((r) => (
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
        maxLength={200}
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
          Devolver pedido
        </button>
        <button type="button" onClick={onClose} className="pressable h-12 rounded-2xl bg-cream/5 font-bold">
          Volver
        </button>
      </div>
    </Sheet>
  );
}

function DeliverSheet({ order, onClose, onConfirm }: { order: DriverOrder | null; onClose: () => void; onConfirm: (photo: File | null) => void }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    setPhoto(null);
    setPreview(null);
  }, [order]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const cash = order && ["efectivo_cop", "efectivo_usd", "efectivo_bs"].includes(order.payment_method);
  return (
    <Sheet open={!!order} onClose={onClose} title={`Entregar ${order?.code ?? ""}`}>
      <p className="text-muted">
        {cash ? (
          <>
            ¿Ya cobraste <b className="text-cream">{formatPrice(order!.total)}</b> y el cliente tiene su pedido?
          </>
        ) : (
          "¿El cliente ya tiene su pedido en la mano?"
        )}
      </p>
      <label className="pressable mt-4 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line p-3">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Foto de entrega" className="h-16 w-16 rounded-xl object-cover" />
        ) : (
          <span className="grid h-16 w-16 place-items-center rounded-xl bg-cream/5">
            <Camera className="h-7 w-7 text-muted" />
          </span>
        )}
        <span className="flex-1 text-sm">
          <b className="block">{photo ? "Cambiar foto" : "Foto de entrega (opcional)"}</b>
          <span className="text-muted">Útil si dejaste el pedido en la puerta o con otra persona.</span>
        </span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setPhoto(f);
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </label>
      <div className="grid gap-2 pb-4 pt-4">
        <button type="button" onClick={() => onConfirm(photo)} className="pressable h-14 rounded-2xl bg-success text-base font-extrabold text-ink">
          Sí, entregado
        </button>
        <button type="button" onClick={onClose} className="pressable h-12 rounded-2xl bg-cream/5 font-bold">
          Todavía no
        </button>
      </div>
    </Sheet>
  );
}
