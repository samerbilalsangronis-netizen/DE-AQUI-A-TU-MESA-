"use client";
import { motion } from "framer-motion";
import { ArrowRight, Banknote, Bike, Check, ChefHat, Clock, MapPin, MessageCircle, Navigation, Package, Phone, ShieldCheck, Store } from "lucide-react";
import { formatPrice, PAYMENT_METHOD_LABEL, toWhatsAppNumber } from "@/lib/format";
import { isCash, mapsHref, type DriverOrder } from "@/lib/delivery/types";
import { cn } from "@/lib/utils";

export const minsSince = (iso: string | null, now: number) => (iso ? Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000)) : 0);
const hour = (iso: string) => new Date(iso).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit", hour12: true });

/** Desde cuándo el pedido está esperando repartidor */
export const waitingSince = (o: DriverOrder) => o.accepted_at ?? o.created_at;

function KitchenState({ o, now }: { o: DriverOrder; now: number }) {
  if (o.status === "ready_for_pickup") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-bold text-success">
        <Check className="h-3.5 w-3.5" /> Listo para retirar
      </span>
    );
  }
  const left = o.prep_eta_minutes != null ? Math.max(0, o.prep_eta_minutes - minsSince(o.accepted_at, now)) : null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/8 px-3 py-1.5 text-xs font-bold">
      <ChefHat className="h-3.5 w-3.5" /> En preparación{left != null ? ` · listo en ~${left} min` : ""}
    </span>
  );
}

function PaymentChip({ o }: { o: DriverOrder }) {
  if (isCash(o.payment_method)) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-warning px-3 py-1.5 text-xs font-extrabold text-ink">
        <Banknote className="h-3.5 w-3.5" /> Cobras {formatPrice(o.total)} · {PAYMENT_METHOD_LABEL[o.payment_method]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/8 px-3 py-1.5 text-xs font-bold">
      <ShieldCheck className={cn("h-3.5 w-3.5", o.payment_verified ? "text-success" : "text-muted")} />
      Ya pagó · {PAYMENT_METHOD_LABEL[o.payment_method]}
    </span>
  );
}

function BusinessBadge({ o, size = 44 }: { o: DriverOrder; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-xl font-display text-lg italic text-white"
      style={{ width: size, height: size, background: o.business.color ?? "var(--color-terracotta)" }}
    >
      {o.business.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={o.business.logo_url} alt="" className="h-full w-full object-cover" />
      ) : (
        o.business.name.charAt(0)
      )}
    </span>
  );
}

/** Tarjeta de pedido disponible: lo justo para decidir en 2 segundos */
export function AvailableCard({
  o,
  now,
  timeout,
  busy,
  gone,
  onAccept,
}: {
  o: DriverOrder;
  now: number;
  timeout: number;
  busy: boolean;
  /** Otro repartidor lo tomó: se muestra un instante antes de desaparecer */
  gone?: boolean;
  onAccept: () => void;
}) {
  const waiting = minsSince(waitingSince(o), now);
  const late = waiting >= timeout;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -60, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={cn("relative overflow-hidden rounded-[22px] border bg-ink-2 p-4", late ? "border-warning" : "border-line")}
    >
      <div className="flex items-center gap-3">
        <BusinessBadge o={o} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold leading-tight">{o.business.name}</p>
          <p className="flex items-center gap-1 truncate text-sm text-muted">
            <ArrowRight className="h-3.5 w-3.5 shrink-0" /> {o.zone_name ?? "Sin zona"}
            {o.zone_eta ? ` · ~${o.zone_eta} min de viaje` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Ganas</p>
          <p className="text-2xl font-extrabold tabular-nums text-success">{formatPrice(o.earning)}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <PaymentChip o={o} />
        <KitchenState o={o} now={now} />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/8 px-3 py-1.5 text-xs font-bold">
          <Package className="h-3.5 w-3.5" /> {o.items_count} {o.items_count === 1 ? "producto" : "productos"}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold",
            late ? "bg-warning/15 text-warning" : "bg-cream/8 text-muted",
          )}
        >
          <Clock className="h-3.5 w-3.5" /> {waiting ? `Esperando ${waiting} min` : "Recién llegado"}
        </span>
      </div>

      <button
        type="button"
        onClick={onAccept}
        disabled={busy || gone}
        className="pressable mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-success text-lg font-extrabold text-ink disabled:opacity-60"
      >
        <Bike className="h-6 w-6" /> {busy ? "Tomando…" : `Aceptar ${o.code}`}
      </button>

      {gone && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 grid place-items-center bg-ink/85 text-center backdrop-blur-sm"
        >
          <p className="text-lg font-extrabold">
            Lo tomó otro repartidor
            <span className="block text-sm font-semibold text-muted">{o.code}</span>
          </p>
        </motion.div>
      )}
    </motion.article>
  );
}

function Action({ href, icon: Icon, label, external }: { href: string; icon: typeof Phone; label: string; external?: boolean }) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="pressable flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-cream/8 px-3 text-sm font-bold"
    >
      <Icon className="h-4.5 w-4.5 shrink-0" /> {label}
    </a>
  );
}

/** Entrega en curso: primero retirar en el negocio, luego llevar al cliente */
export function ActiveCard({
  o,
  now,
  busy,
  driverName,
  onPickedUp,
  onDelivered,
  onRelease,
}: {
  o: DriverOrder;
  now: number;
  busy: boolean;
  driverName: string;
  onPickedUp: () => void;
  onDelivered: () => void;
  onRelease: () => void;
}) {
  const picked = o.status === "picked_up";
  const firstName = o.customer_name.split(" ")[0];
  const waText = `Hola ${firstName}, soy ${driverName.split(" ")[0]} de De Aquí a Tu Mesa. Voy en camino con tu pedido ${o.code} de ${o.business.name}.`;
  const change = o.cash_change_for != null && o.cash_change_for > o.total ? o.cash_change_for - o.total : null;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="overflow-hidden rounded-[22px] border border-line bg-ink-2"
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <BusinessBadge o={o} size={36} />
        <p className="min-w-0 flex-1 truncate font-extrabold">
          {o.code} <span className="font-semibold text-muted">· {o.business.name}</span>
        </p>
        <span className="text-lg font-extrabold tabular-nums text-success">{formatPrice(o.earning)}</span>
      </header>

      {/* pasos */}
      <ol className="grid grid-cols-2 gap-1 px-4 pt-3 text-xs font-bold">
        <li className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5", picked ? "bg-success/15 text-success" : "bg-brand text-on-brand")}>
          {picked ? <Check className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />} 1. Retirar
        </li>
        <li className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5", picked ? "bg-brand text-on-brand" : "bg-cream/5 text-muted")}>
          <MapPin className="h-3.5 w-3.5" /> 2. Entregar
        </li>
      </ol>

      <div className="space-y-3 p-4">
        {!picked ? (
          <>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Retira en</p>
              <p className="text-xl font-extrabold">{o.business.name}</p>
              <p className="text-muted">{o.business.address ?? "Dirección no registrada"}</p>
              <div className="mt-2">
                <KitchenState o={o} now={now} />
              </div>
            </div>
            <div className="flex gap-2">
              <Action href={mapsHref(o.business.address ?? o.business.name)} icon={Navigation} label="Cómo llegar" external />
              {o.business.phone && <Action href={`tel:${o.business.phone}`} icon={Phone} label="Llamar" />}
            </div>
            <p className="rounded-2xl bg-cream/5 px-4 py-3 text-sm">
              Va para <b>{o.zone_name ?? "—"}</b> · {o.items_count} {o.items_count === 1 ? "producto" : "productos"}
              {isCash(o.payment_method) && (
                <>
                  {" "}
                  · <b className="text-warning">cobras {formatPrice(o.total)}</b>
                </>
              )}
            </p>
            {o.status !== "ready_for_pickup" && (
              <p className="text-sm text-muted">La cocina aún no lo marca listo. Puedes confirmarlo igual si ya te lo entregaron.</p>
            )}
            <button
              type="button"
              onClick={onPickedUp}
              disabled={busy}
              className="pressable flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-lg font-extrabold text-on-brand disabled:opacity-60"
            >
              <Package className="h-6 w-6" /> Ya lo recogí
            </button>
            <button type="button" onClick={onRelease} disabled={busy} className="w-full py-2 text-sm font-bold text-muted hover:text-cream">
              No puedo llevarlo
            </button>
          </>
        ) : (
          <>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Entrega a</p>
              <p className="text-xl font-extrabold">{o.customer_name}</p>
              <p>{o.address}</p>
              {o.address_reference && <p className="text-sm text-muted">Referencia: {o.address_reference}</p>}
              <p className="text-sm text-muted">
                {o.zone_name} · recogido a las {o.picked_up_at ? hour(o.picked_up_at) : "—"} ({minsSince(o.picked_up_at, now)} min)
              </p>
            </div>
            <div className="flex gap-2">
              <Action href={mapsHref(o.address, o.lat, o.lng)} icon={Navigation} label="Mapa" external />
              <Action href={`tel:${o.customer_phone}`} icon={Phone} label="Llamar" />
              <Action
                href={`https://wa.me/${toWhatsAppNumber(o.customer_phone)}?text=${encodeURIComponent(waText)}`}
                icon={MessageCircle}
                label="WhatsApp"
                external
              />
            </div>
            {isCash(o.payment_method) ? (
              <div className="rounded-2xl bg-warning px-4 py-3 text-ink">
                <p className="text-xs font-extrabold uppercase tracking-wider opacity-70">Cobra en efectivo</p>
                <p className="text-3xl font-extrabold tabular-nums">{formatPrice(o.total)}</p>
                <p className="text-sm font-bold">
                  {PAYMENT_METHOD_LABEL[o.payment_method]}
                  {o.cash_change_for != null && ` · paga con ${formatPrice(o.cash_change_for)}`}
                  {change != null && ` · vuelto ${formatPrice(change)}`}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl bg-success/15 px-4 py-3 text-success">
                <ShieldCheck className="h-6 w-6 shrink-0" />
                <p className="text-sm font-bold">
                  Ya pagó por {PAYMENT_METHOD_LABEL[o.payment_method]}. No cobres nada.
                  {!o.payment_verified && <span className="block font-semibold text-warning">El negocio aún no marca el pago como verificado.</span>}
                </p>
              </div>
            )}
            {o.notes && <p className="rounded-2xl bg-cream/5 px-4 py-3 text-sm">📝 {o.notes}</p>}
            <button
              type="button"
              onClick={onDelivered}
              disabled={busy}
              className="pressable flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-success text-lg font-extrabold text-ink disabled:opacity-60"
            >
              <Check className="h-6 w-6" /> Entregado
            </button>
          </>
        )}
      </div>
    </motion.article>
  );
}
