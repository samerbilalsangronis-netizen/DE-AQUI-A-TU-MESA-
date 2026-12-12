"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bike, ChefHat, CircleCheck, Clock, Loader2, MessageCircle, Package, Phone, Receipt, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PushCard } from "@/components/pwa/PushCard";
import { usePush } from "@/components/pwa/usePush";
import { themeStyle } from "@/components/theme/BusinessTheme";
import { Button } from "@/components/ui/Button";
import { useHydrated } from "@/hooks/useHydrated";
import { parseDbError } from "@/lib/errors";
import { formatPrice, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, toWhatsAppNumber } from "@/lib/format";
import { fetchTracking, submitReview } from "@/lib/orders/api";
import type { OrderTracking } from "@/lib/orders/types";
import { PROOF_METHODS, TRACKING_STEPS } from "@/lib/orders/types";
import { notifyLocal } from "@/lib/push/client";
import { cn } from "@/lib/utils";
import { useMyOrders } from "@/stores/myOrders";
import type { OrderStatus } from "@/types/domain";

/** Cada cuánto se consulta el estado. El cliente no tiene sesión, así que no puede usar
 *  Realtime (las políticas RLS no le dejan leer `orders`): consulta la RPC acotada. */
export const TRACKING_POLL_MS = 8000;
const FINAL: OrderStatus[] = ["delivered", "rejected", "cancelled"];

const STEP_ICON: Record<string, typeof Clock> = {
  pending: Receipt,
  accepted: CircleCheck,
  preparing: ChefHat,
  ready_for_pickup: Package,
  picked_up: Bike,
  delivered: CircleCheck,
};

function headline(t: OrderTracking): { title: string; text: string } {
  const b = t.business?.name ?? "El negocio";
  switch (t.status) {
    case "pending":
      return PROOF_METHODS.includes(t.payment_method) && !t.payment_verified
        ? { title: "Verificando tu pago", text: `${b} está revisando tu comprobante.` }
        : { title: "Pedido recibido", text: `Esperando que ${b} lo confirme.` };
    case "accepted":
      return { title: `¡${b} aceptó tu pedido!`, text: "En un momento empiezan a prepararlo." };
    case "preparing":
      return { title: "Preparando tu pedido", text: t.prep_eta_minutes ? `Estará listo en unos ${t.prep_eta_minutes} min.` : "Ya está en la cocina." };
    case "ready_for_pickup":
      return { title: "¡Tu pedido está listo!", text: "Un repartidor va a buscarlo." };
    case "picked_up":
      return { title: "Va en camino", text: t.zone ? `Llega a ${t.zone.name} en unos ${t.zone.eta_minutes} min.` : "Ya casi llega." };
    case "delivered":
      return { title: "¡Buen provecho!", text: "Tu pedido fue entregado." };
    case "rejected":
      return { title: "No pudieron aceptar tu pedido", text: t.cancel_reason ?? `${b} no puede atenderlo ahora.` };
    case "cancelled":
      return { title: "Pedido cancelado", text: t.cancel_reason ?? "Este pedido fue cancelado." };
  }
}

const time = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit", hour12: true }) : null;

/** Seguimiento público del pedido (código + token del enlace). */
export function OrderTracker({ code, token: tokenFromUrl }: { code: string; token: string | null }) {
  const hydrated = useHydrated();
  const mine = useMyOrders((s) => s.orders.find((o) => o.code === code.toUpperCase()));
  const token = tokenFromUrl ?? mine?.token ?? null;
  const push = usePush(token ? { kind: "order", code: code.toUpperCase(), token } : null);
  // Sin Web Push (demo), la pestaña en segundo plano sigue consultando para poder avisar
  const watchInBackground = push.state === "on" && push.localNotices;

  const q = useQuery({
    queryKey: ["tracking", code, token],
    queryFn: () => fetchTracking(code, token),
    enabled: hydrated && !!token,
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return s && FINAL.includes(s) ? false : TRACKING_POLL_MS;
    },
    refetchIntervalInBackground: watchInBackground,
    staleTime: 0,
  });

  const t = q.data;

  // Aviso local cuando cambia el estado y la app no está a la vista (con Web Push llega del servidor)
  const lastStatus = useRef<OrderStatus | null>(null);
  useEffect(() => {
    if (!t) return;
    const prev = lastStatus.current;
    lastStatus.current = t.status;
    if (!prev || prev === t.status || !watchInBackground || document.visibilityState === "visible") return;
    if (!["accepted", "picked_up", "delivered", "rejected", "cancelled"].includes(t.status)) return;
    const h = headline(t);
    notifyLocal({ title: h.title, body: h.text, url: location.pathname + location.search, tag: `track-${t.id}` });
  }, [t, watchInBackground]);

  const style = useMemo(() => (t?.business ? themeStyle(t.business.theme) : undefined), [t?.business]);

  const header = (
    <header className="glass pt-safe sticky top-0 z-30 border-b border-line">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-3 px-4">
        <Link href="/pedidos" aria-label="Mis pedidos" className="pressable grid h-11 w-11 place-items-center rounded-full bg-cream/5">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-tight">Pedido {code.toUpperCase()}</h1>
          <p className="truncate text-xs text-muted">{t?.business?.name ?? "Seguimiento"}</p>
        </div>
        {t && !FINAL.includes(t.status) && (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> En vivo
          </span>
        )}
      </div>
    </header>
  );

  if (!hydrated || (q.isPending && token)) {
    return (
      <div className="min-h-dvh">
        {header}
        <div className="grid place-items-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-muted" />
        </div>
      </div>
    );
  }

  if (!t) {
    return (
      <div className="min-h-dvh">
        {header}
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <p className="text-xl font-extrabold">{q.isError ? "No pudimos cargar tu pedido" : "No encontramos este pedido"}</p>
          <p className="mt-2 text-muted">
            {q.isError
              ? parseDbError(q.error).message
              : "Abre el enlace de seguimiento desde el mismo teléfono donde hiciste el pedido."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {q.isError && (
              <Button onClick={() => q.refetch()} className="w-full">
                Reintentar
              </Button>
            )}
            <Link href="/pedidos" className="pressable inline-flex h-12 items-center justify-center rounded-full border border-line font-bold">
              Ver mis pedidos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const h = headline(t);
  const failed = t.status === "rejected" || t.status === "cancelled";
  const currentIdx = TRACKING_STEPS.findIndex((s) => s.status === t.status);

  return (
    <div style={style} className="min-h-dvh">
      {header}
      <main className="mx-auto max-w-2xl space-y-5 px-4 pb-10 pt-5">
        {/* Estado actual */}
        <section className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink-2 p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-30 blur-3xl"
            style={{ background: failed ? "var(--danger)" : "var(--brand-primary)" }}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={t.status + String(t.payment_verified)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <p className={cn("text-xs font-bold uppercase tracking-wider", failed ? "text-danger" : "text-brand")}>{ORDER_STATUS_LABEL[t.status]}</p>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight">{h.title}</h2>
              <p className="mt-1 text-muted">{h.text}</p>
            </motion.div>
          </AnimatePresence>
        </section>

        {!FINAL.includes(t.status) && (
          <PushCard push={push} compact title="Avísame cuando cambie mi pedido" text="Te avisamos cuando lo acepten, salga y llegue." />
        )}

        {/* Línea de tiempo */}
        {!failed ? (
          <section aria-label="Progreso del pedido" className="rounded-[var(--radius-card)] bg-ink-2 p-5">
            <ol className="relative">
              {TRACKING_STEPS.map((step, i) => {
                const done = i <= currentIdx;
                const current = i === currentIdx && t.status !== "delivered";
                const Icon = STEP_ICON[step.status];
                const at = time(t[step.at] as string | null);
                const last = i === TRACKING_STEPS.length - 1;
                return (
                  <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
                    {!last && (
                      <span aria-hidden className="absolute left-[19px] top-10 h-[calc(100%-40px+4px)] w-0.5 overflow-hidden rounded-full bg-line">
                        <motion.span
                          className="block w-full origin-top bg-brand"
                          initial={false}
                          animate={{ scaleY: i < currentIdx ? 1 : 0 }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          style={{ height: "100%" }}
                        />
                      </span>
                    )}
                    <motion.span
                      initial={false}
                      animate={{ scale: current ? [1, 1.08, 1] : 1 }}
                      transition={current ? { duration: 1.6, repeat: Infinity } : { duration: 0.2 }}
                      className={cn(
                        "relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors duration-500",
                        done ? "bg-brand text-on-brand" : "bg-ink text-muted",
                      )}
                      style={current ? { boxShadow: "0 0 0 6px color-mix(in oklab, var(--brand-primary) 22%, transparent)" } : undefined}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.span>
                    <div className="flex min-h-10 flex-1 items-center justify-between gap-2">
                      <p className={cn("font-bold", done ? "text-cream" : "text-muted")}>{ORDER_STATUS_LABEL[step.status]}</p>
                      {at && done && <p className="text-xs tabular-nums text-muted">{at}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : (
          <section className="flex items-center gap-3 rounded-[var(--radius-card)] bg-danger/10 p-5 text-danger">
            <XCircle className="h-6 w-6 shrink-0" />
            <p className="text-sm font-semibold">Si ya pagaste, el negocio te contactará para la devolución.</p>
          </section>
        )}

        {/* Repartidor */}
        <AnimatePresence>
          {t.driver && t.status !== "delivered" && !failed && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 rounded-[var(--radius-card)] bg-ink-2 p-4"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/15 text-brand">
                <Bike className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Tu repartidor</p>
                <p className="truncate font-extrabold">{t.driver.name ?? "Repartidor"}</p>
                {t.driver.vehicle && <p className="text-xs text-muted">{t.driver.vehicle}</p>}
              </div>
              {t.driver.phone && <ContactButtons phone={t.driver.phone} name={t.driver.name ?? "repartidor"} code={t.code} />}
            </motion.section>
          )}
        </AnimatePresence>

        {t.status === "delivered" && !t.reviewed && token && <ReviewForm code={t.code} token={token} hasDriver={!!t.driver} />}
        {t.status === "delivered" && t.reviewed && (
          <p className="rounded-[var(--radius-card)] bg-ink-2 p-4 text-center text-sm font-semibold text-muted">¡Gracias por tu calificación!</p>
        )}

        {/* Resumen */}
        <section className="rounded-[var(--radius-card)] bg-ink-2 p-5">
          <h3 className="font-extrabold">Tu pedido</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {t.items.map((i, k) => (
              <li key={k} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-bold text-brand">{i.quantity}×</span> {i.name}
                  {i.options.length > 0 && <span className="block truncate text-xs text-muted">{i.options.map((o) => o.name).join(" · ")}</span>}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(i.unit_price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Envío{t.zone ? ` · ${t.zone.name}` : ""}</dt>
              <dd className="tabular-nums">{formatPrice(t.delivery_fee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Pago</dt>
              <dd>{PAYMENT_METHOD_LABEL[t.payment_method]}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <dt className="font-bold">Total</dt>
              <dd className="text-xl font-extrabold tabular-nums">{formatPrice(t.total)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted">Entrega en: {t.address}</p>
        </section>

        {/* Contacto del negocio */}
        {t.business && (t.business.whatsapp || t.business.phone) && (
          <section className="flex items-center gap-3 rounded-[var(--radius-card)] bg-ink-2 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">¿Alguna duda?</p>
              <p className="truncate font-extrabold">{t.business.name}</p>
            </div>
            <ContactButtons phone={(t.business.whatsapp ?? t.business.phone)!} name={t.business.name} code={t.code} />
          </section>
        )}
      </main>
    </div>
  );
}

/** Llamada (tel:) y WhatsApp (wa.me). Nunca usamos la API de mensajería. */
function ContactButtons({ phone, name, code }: { phone: string; name: string; code: string }) {
  const msg = encodeURIComponent(`Hola ${name}, te escribo por el pedido ${code} de De Aquí a Tu Mesa.`);
  return (
    <div className="flex shrink-0 gap-2">
      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} aria-label={`Llamar a ${name}`} className="pressable grid h-11 w-11 place-items-center rounded-full bg-cream/5 hover:bg-cream/10">
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={`https://wa.me/${toWhatsAppNumber(phone)}?text=${msg}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Escribir a ${name} por WhatsApp`}
        className="pressable grid h-11 w-11 place-items-center rounded-full bg-[#25D366] text-[#0b2e17]"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}

function Stars({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-muted">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <motion.button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} de 5`}
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              onChange(n);
              navigator.vibrate?.(10);
            }}
            className="grid h-11 w-11 place-items-center"
          >
            <Star className={cn("h-8 w-8 transition-colors", n <= value ? "fill-warning text-warning" : "text-muted/50")} />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function ReviewForm({ code, token, hasDriver }: { code: string; token: string; hasDriver: boolean }) {
  const qc = useQueryClient();
  const [biz, setBiz] = useState(0);
  const [drv, setDrv] = useState(0);
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!biz) return setError("Elige de 1 a 5 estrellas para el negocio");
    setPending(true);
    setError(null);
    try {
      await submitReview(code, token, biz, hasDriver && drv ? drv : undefined, comment.trim() || undefined);
      await qc.invalidateQueries({ queryKey: ["tracking", code] });
    } catch (e) {
      setError(parseDbError(e).message);
    } finally {
      setPending(false);
    }
  };

  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 rounded-[var(--radius-card)] bg-ink-2 p-5">
      <h3 className="text-lg font-extrabold">¿Qué tal estuvo?</h3>
      <Stars label="El negocio" value={biz} onChange={setBiz} />
      {hasDriver && <Stars label="El repartidor" value={drv} onChange={setDrv} />}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Cuéntanos algo (opcional)"
        className="w-full resize-none rounded-2xl border border-line bg-ink px-4 py-3 text-cream outline-none placeholder:text-muted/70 focus:border-brand"
      />
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <Button onClick={send} disabled={pending} className="w-full">
        {pending && <Loader2 className="h-5 w-5 animate-spin" />} Enviar calificación
      </Button>
    </motion.section>
  );
}
