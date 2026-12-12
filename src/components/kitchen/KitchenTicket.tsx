"use client";
import { motion } from "framer-motion";
import { Bike, Check, ChefHat, Clock, Eye, MapPin, MessageCircle, MoreHorizontal, Phone, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { formatPrice, PAYMENT_METHOD_LABEL, toWhatsAppNumber } from "@/lib/format";
import type { KitchenOrder } from "@/lib/kitchen/types";
import { CASH_METHODS, PROOF_METHODS } from "@/lib/orders/types";
import { cn } from "@/lib/utils";

export type TicketAction =
  | { type: "accept" }
  | { type: "reject" }
  | { type: "cancel" }
  | { type: "preparing" }
  | { type: "ready" }
  | { type: "verify"; value: boolean }
  | { type: "proof" };

type Tone = "ok" | "warn" | "late";

/** Minutos transcurridos y qué tan atrasado va, según el estado */
export function lateness(o: KitchenOrder, now: number, avgPrep: number): { minutes: number; tone: Tone; label: string } {
  const mins = (iso: string | null) => (iso ? Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000)) : 0);
  switch (o.status) {
    case "pending": {
      const m = mins(o.created_at);
      return { minutes: m, tone: m >= 6 ? "late" : m >= 3 ? "warn" : "ok", label: `${m} min esperando` };
    }
    case "accepted":
    case "preparing": {
      const m = mins(o.accepted_at);
      const eta = o.prep_eta_minutes ?? avgPrep;
      return { minutes: m, tone: m >= eta + 5 ? "late" : m >= eta ? "warn" : "ok", label: `${m} de ${eta} min` };
    }
    case "ready_for_pickup": {
      const m = mins(o.ready_at);
      return { minutes: m, tone: m >= 20 ? "late" : m >= 10 ? "warn" : "ok", label: `listo hace ${m} min` };
    }
    case "picked_up": {
      const m = mins(o.picked_up_at);
      return { minutes: m, tone: m >= 40 ? "late" : m >= 25 ? "warn" : "ok", label: `en camino ${m} min` };
    }
    default:
      return { minutes: 0, tone: "ok", label: "" };
  }
}

const TONE_CLS: Record<Tone, string> = {
  ok: "bg-cream/8 text-cream",
  warn: "bg-warning text-ink",
  late: "bg-danger text-white",
};

const hour = (iso: string) => new Date(iso).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit", hour12: true });

/** Ticket de cocina: grande, legible a un metro de distancia y con botones de dedo entero. */
export function KitchenTicket({
  order: o,
  now,
  avgPrep,
  busy,
  onAction,
}: {
  order: KitchenOrder;
  now: number;
  avgPrep: number;
  busy: boolean;
  onAction: (a: TicketAction) => void;
}) {
  const [menu, setMenu] = useState(false);
  const late = lateness(o, now, avgPrep);
  const isNew = o.status === "pending";
  const needsProof = PROOF_METHODS.includes(o.payment_method);
  const isCash = CASH_METHODS.includes(o.payment_method);
  const canCancel = ["accepted", "preparing", "ready_for_pickup"].includes(o.status);
  const units = o.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <motion.article
      layout
      layoutId={o.id}
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={cn("relative overflow-hidden rounded-[22px] bg-ink-2 shadow-[var(--shadow-soft)]", isNew && "kds-new")}
      aria-label={`Pedido ${o.code}`}
    >
      {/* cabecera */}
      <header className="flex items-center gap-2 border-b border-dashed border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="whitespace-nowrap text-xl font-extrabold tracking-wide">{o.code}</p>
          <p className="truncate text-xs text-muted">
            {hour(o.created_at)} · {units} {units === 1 ? "producto" : "productos"}
          </p>
        </div>
        {late.label && (
          <span className={cn("flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums", TONE_CLS[late.tone])}>
            <Clock className="h-3.5 w-3.5" /> {late.label}
          </span>
        )}
        {canCancel && (
          <div className="relative">
            <button
              type="button"
              aria-label="Más acciones"
              onClick={() => setMenu((v) => !v)}
              className="pressable grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-cream/5 hover:text-cream"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
            {menu && (
              <div className="absolute right-0 top-11 z-10 w-48 rounded-2xl bg-ink p-1.5 shadow-[var(--shadow-float)]">
                <button
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    onAction({ type: "cancel" });
                  }}
                  className="flex h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-bold text-danger hover:bg-danger/10"
                >
                  <X className="h-4 w-4" /> Cancelar pedido
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* productos */}
      <ul className="space-y-2.5 px-4 py-3">
        {o.items.map((i, k) => (
          <li key={k} className="flex gap-3">
            <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-brand px-1.5 text-base font-extrabold text-on-brand">{i.quantity}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-bold leading-snug">{i.name}</p>
              {i.options.length > 0 && <p className="text-sm leading-snug text-muted">+ {i.options.map((x) => x.name).join(", ")}</p>}
              {i.notes && <p className="mt-1 rounded-lg bg-warning/15 px-2 py-1 text-sm font-semibold text-warning">“{i.notes}”</p>}
            </div>
          </li>
        ))}
      </ul>
      {o.notes && (
        <p className="mx-4 mb-3 rounded-xl bg-warning/15 px-3 py-2 text-sm font-semibold text-warning">
          Nota: {o.notes}
        </p>
      )}

      {/* pago y cliente */}
      <div className="space-y-2 border-t border-dashed border-line px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{PAYMENT_METHOD_LABEL[o.payment_method]}</span>
          <span className="text-muted">·</span>
          <span className="font-extrabold tabular-nums">{formatPrice(o.total)}</span>
          {needsProof &&
            (o.payment_verified ? (
              <span className="ml-auto flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-bold text-success">
                <ShieldCheck className="h-3.5 w-3.5" /> Pago verificado
              </span>
            ) : (
              <span className="ml-auto rounded-full bg-warning/15 px-2.5 py-1 text-xs font-bold text-warning">Sin verificar</span>
            ))}
        </div>
        {isCash && o.cash_change_for ? (
          <p className="text-muted">
            Paga con <b className="text-cream">{formatPrice(o.cash_change_for)}</b>
            {o.payment_method === "efectivo_cop" && o.cash_change_for > o.total && (
              <>
                {" "}
                → vuelto <b className="text-cream">{formatPrice(o.cash_change_for - o.total)}</b>
              </>
            )}
          </p>
        ) : null}
        {needsProof && (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!o.payment_proof_url}
              onClick={() => onAction({ type: "proof" })}
              className="pressable flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-cream/5 text-sm font-bold disabled:opacity-40"
            >
              <Eye className="h-4 w-4 shrink-0" /> {o.payment_proof_url ? "Comprobante" : "Sin captura"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction({ type: "verify", value: !o.payment_verified })}
              className={cn(
                "pressable flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold",
                o.payment_verified ? "bg-cream/5 text-muted" : "bg-success text-ink",
              )}
            >
              {o.payment_verified ? "Desmarcar" : (
                <>
                  <Check className="h-4 w-4 shrink-0" /> Verificar pago
                </>
              )}
            </button>
          </div>
        )}
        <div className="flex items-center gap-2 pt-1">
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{o.customer_name}</p>
            <p className="flex items-center gap-1 truncate text-xs text-muted">
              <MapPin className="h-3 w-3 shrink-0" />
              {o.zone_name ? `${o.zone_name} · ` : ""}
              {o.address}
              {o.address_reference ? ` (${o.address_reference})` : ""}
            </p>
          </div>
          <a href={`tel:${o.customer_phone.replace(/[^\d+]/g, "")}`} aria-label="Llamar al cliente" className="pressable grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream/5">
            <Phone className="h-4 w-4" />
          </a>
          <a
            href={`https://wa.me/${toWhatsAppNumber(o.customer_phone)}?text=${encodeURIComponent(`Hola ${o.customer_name}, te escribimos por tu pedido ${o.code}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp del cliente"
            className="pressable grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366] text-[#0b2e17]"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
        {o.driver && (
          <p className="flex items-center gap-2 rounded-xl bg-cream/5 px-3 py-2 font-semibold">
            <Bike className="h-4 w-4 text-brand" /> {o.driver.name ?? "Repartidor"}
            {o.driver.vehicle ? <span className="text-muted">· {o.driver.vehicle}</span> : null}
          </p>
        )}
      </div>

      {/* acciones */}
      <footer className="flex gap-2 p-3 pt-1">
        {o.status === "pending" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction({ type: "reject" })}
              className="pressable h-14 flex-1 rounded-2xl bg-cream/5 text-base font-extrabold text-danger disabled:opacity-50"
            >
              Rechazar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction({ type: "accept" })}
              className="pressable h-14 flex-[2] rounded-2xl bg-success text-lg font-extrabold text-ink disabled:opacity-50"
            >
              Aceptar
            </button>
          </>
        )}
        {o.status === "accepted" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction({ type: "preparing" })}
              className="pressable flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-cream/5 font-extrabold disabled:opacity-50"
            >
              <ChefHat className="h-5 w-5" /> Empezar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction({ type: "ready" })}
              className="pressable h-14 flex-1 rounded-2xl bg-brand font-extrabold text-on-brand disabled:opacity-50"
            >
              Listo
            </button>
          </>
        )}
        {o.status === "preparing" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction({ type: "ready" })}
            className="pressable h-14 w-full rounded-2xl bg-brand text-lg font-extrabold text-on-brand disabled:opacity-50"
          >
            Listo para retirar
          </button>
        )}
        {o.status === "ready_for_pickup" && (
          <p className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cream/5 text-sm font-bold text-muted">
            <Bike className="h-4 w-4" /> {o.driver ? "El repartidor va a retirarlo" : "Esperando repartidor"}
          </p>
        )}
      </footer>
    </motion.article>
  );
}
