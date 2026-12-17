"use client";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Banknote,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  LocateFixed,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { themeStyle } from "@/components/theme/BusinessTheme";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/hooks/useAccount";
import { useDemoBusiness } from "@/hooks/useDemoBusiness";
import { listAddresses, saveAddress } from "@/lib/account/api";
import { canOrder } from "@/lib/account/types";
import { useHydrated } from "@/hooks/useHydrated";
import { parseDbError } from "@/lib/errors";
import { formatPrice, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { placeOrder, PROOF_ACCEPT, PROOF_MAX_BYTES } from "@/lib/orders/api";
import { checkoutSchema } from "@/lib/orders/schema";
import type { PlacedOrder } from "@/lib/orders/types";
import { CASH_METHODS, PROOF_METHODS } from "@/lib/orders/types";
import { cn } from "@/lib/utils";
import { cartSubtotal, unitPrice, useCart } from "@/stores/cart";
import { useMyOrders, useSavedCustomer } from "@/stores/myOrders";
import type { Business, PaymentMethod, Zone } from "@/types/domain";
import { AccountGate } from "./AccountGate";
import { OrderConfirmation } from "./OrderConfirmation";

export type CheckoutBusiness = Pick<
  Business,
  | "id"
  | "slug"
  | "name"
  | "phone"
  | "whatsapp"
  | "address"
  | "logo_url"
  | "theme"
  | "is_open"
  | "min_order"
  | "payment_info"
  | "accepted_payment_methods"
  | "avg_prep_minutes"
>;

type Field = "name" | "phone" | "address" | "address_reference" | "zone_id" | "method" | "hasProof" | "cash_change_for" | "notes";
const FIELD_ORDER: Field[] = ["name", "phone", "zone_id", "address", "method", "hasProof", "cash_change_for"];

const METHOD_ICON: Record<PaymentMethod, typeof Wallet> = {
  efectivo_cop: Banknote,
  efectivo_usd: Banknote,
  efectivo_bs: Banknote,
  pago_movil: Smartphone,
  zelle: Wallet,
  binance: Wallet,
};
const CASH_HINT: Partial<Record<PaymentMethod, string>> = {
  efectivo_cop: "¿Con cuánto pagas? (en pesos)",
  efectivo_usd: "¿Con cuánto pagas? (en dólares)",
  efectivo_bs: "¿Con cuánto pagas? (en bolívares)",
};

const inputCls =
  "h-14 w-full rounded-2xl border bg-ink-2 px-4 text-cream outline-none transition-colors placeholder:text-muted/70 focus:border-brand";

/** Checkout de un negocio: datos, zona (calcula el envío), pago y comprobante. */
export function Checkout({ business: initialBusiness, zones }: { business: CheckoutBusiness; zones: Zone[] }) {
  const business = useDemoBusiness(initialBusiness);
  const hydrated = useHydrated();
  const { items, business: cartBusiness, clear } = useCart();
  const saved = useSavedCustomer((s) => s.customer);
  const saveCustomer = useSavedCustomer((s) => s.save);
  const addOrder = useMyOrders((s) => s.add);
  const { account, mode, loading: accountLoading, refresh: refreshAccount } = useAccount();
  const qc = useQueryClient();
  const addressesQuery = useQuery({
    queryKey: ["addresses", account?.id],
    queryFn: listAddresses,
    enabled: Boolean(account),
  });
  const addresses = addressesQuery.data ?? [];
  const [saveThisAddress, setSaveThisAddress] = useState(true);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    address_reference: "",
    zone_id: "",
    method: (business.accepted_payment_methods[0] ?? "efectivo_cop") as PaymentMethod,
    cash_change_for: "",
    notes: "",
  });
  const [proof, setProof] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [placed, setPlaced] = useState<{ order: PlacedOrder; eta: string } | null>(null);
  const refs = useRef<Partial<Record<Field, HTMLElement | null>>>({});

  // Nombre y teléfono de la cuenta
  useEffect(() => {
    if (!account) return;
    setForm((f) => ({ ...f, name: f.name || account.full_name, phone: f.phone || account.phone }));
  }, [account]);

  // Datos guardados del pedido anterior
  useEffect(() => {
    if (!saved) return;
    setForm((f) => ({
      ...f,
      name: f.name || saved.name,
      phone: f.phone || saved.phone,
      address: f.address || saved.address,
      address_reference: f.address_reference || saved.address_reference,
      zone_id: f.zone_id || (zones.some((z) => z.id === saved.zone_id) ? saved.zone_id : ""),
    }));
  }, [saved, zones]);

  useEffect(() => {
    if (!proof) return setProofPreview(null);
    if (!proof.type.startsWith("image/")) return setProofPreview(null);
    const url = URL.createObjectURL(proof);
    setProofPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [proof]);

  const sameBusiness = cartBusiness?.id === business.id;
  const lines = sameBusiness ? items : [];
  const subtotal = cartSubtotal(lines);
  const zone = zones.find((z) => z.id === form.zone_id) ?? null;
  const fee = zone?.delivery_fee ?? 0;
  const total = subtotal + fee;
  const belowMin = subtotal < business.min_order;
  const needsProof = PROOF_METHODS.includes(form.method);
  const isCash = CASH_METHODS.includes(form.method);
  const style = useMemo(() => themeStyle(business.theme), [business.theme]);
  const sameAsSaved = addresses.some(
    (a) => a.address.trim().toLowerCase() === form.address.trim().toLowerCase() && (a.zone_id ?? "") === form.zone_id,
  );
  const pickAddress = (a: (typeof addresses)[number]) => {
    setForm((f) => ({
      ...f,
      address: a.address,
      address_reference: a.address_reference ?? "",
      zone_id: a.zone_id && zones.some((z) => z.id === a.zone_id) ? a.zone_id : f.zone_id,
    }));
    setErrors((e) => ({ ...e, address: undefined, zone_id: undefined }));
  };

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as Field]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onProof = (file: File | undefined) => {
    if (!file) return;
    if (file.size > PROOF_MAX_BYTES) {
      setErrors((e) => ({ ...e, hasProof: "La imagen pesa más de 8 MB. Envía una captura más liviana." }));
      return;
    }
    setProof(file);
    setErrors((e) => ({ ...e, hasProof: undefined }));
  };

  const locate = () => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const parsed = checkoutSchema.safeParse({ ...form, hasProof: !!proof, total });
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as Field;
        next[k] ??= issue.message;
      }
      setErrors(next);
      const first = FIELD_ORDER.find((f) => next[f]);
      if (first) refs.current[first]?.scrollIntoView({ behavior: "smooth", block: "center" });
      navigator.vibrate?.([10, 40, 10]);
      return;
    }
    if (!zone) return;
    setPending(true);
    try {
      const d = parsed.data;
      const change = d.cash_change_for ? Number(d.cash_change_for.replace(/\D/g, "")) || undefined : undefined;
      const order = await placeOrder(
        {
          businessId: business.id,
          customer: {
            name: d.name,
            phone: d.phone,
            address: d.address,
            address_reference: d.address_reference || undefined,
            zone_id: d.zone_id,
            ...(coords ?? {}),
          },
          payment: { method: d.method, proof: needsProof ? proof : null, cash_change_for: isCash ? change : undefined },
          items: lines.map((i) => ({
            product_id: i.productId,
            quantity: i.quantity,
            option_ids: i.options.map((o) => o.id),
            notes: i.notes,
          })),
          notes: d.notes || undefined,
        },
        {
          business: {
            name: business.name,
            slug: business.slug,
            phone: business.phone,
            whatsapp: business.whatsapp,
            logo_url: business.logo_url,
            theme: business.theme,
          },
          isOpen: business.is_open,
          minOrder: business.min_order,
          businessAddress: business.address,
          zone: { id: zone.id, name: zone.name, eta_minutes: zone.eta_minutes, delivery_fee: zone.delivery_fee },
          items: lines.map((i) => ({
            name: i.name,
            quantity: i.quantity,
            unit_price: unitPrice(i),
            options: i.options.map((o) => ({ name: o.name })),
            notes: i.notes ?? null,
          })),
        },
      );
      if (account && saveThisAddress && !sameAsSaved && addresses.length < 8) {
        saveAddress({
          label: addresses.length === 0 ? "Casa" : `Dirección ${addresses.length + 1}`,
          address: d.address,
          address_reference: d.address_reference || null,
          zone_id: d.zone_id,
        })
          .then(() => qc.invalidateQueries({ queryKey: ["addresses", account.id] }))
          .catch(() => {});
      }
      saveCustomer({
        name: d.name,
        phone: d.phone,
        address: d.address,
        address_reference: d.address_reference ?? "",
        zone_id: d.zone_id,
      });
      addOrder({
        code: order.code,
        token: order.tracking_token,
        businessName: business.name,
        businessSlug: business.slug,
        color: business.theme.primary,
        total: order.total,
        itemsCount: lines.reduce((s, i) => s + i.quantity, 0),
        createdAt: new Date().toISOString(),
      });
      const min = business.avg_prep_minutes + zone.eta_minutes;
      setPlaced({ order, eta: `${min}–${min + 15} min` });
      clear();
      navigator.vibrate?.(10);
      window.scrollTo({ top: 0 });
    } catch (err) {
      const e = parseDbError(err);
      setSubmitError(e.message);
      if (/^DAM_(AUTH_REQUIRED|KYC_|ACCOUNT_BLOCKED)/.test(e.code)) refreshAccount();
      navigator.vibrate?.([10, 40, 10]);
    } finally {
      setPending(false);
    }
  };

  if (placed) {
    return (
      <div style={style}>
        <OrderConfirmation business={business} order={placed.order} eta={placed.eta} />
      </div>
    );
  }

  const header = (
    <header className="glass pt-safe sticky top-0 z-30 border-b border-line">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-3 px-4">
        <Link href={`/${business.slug}`} aria-label="Volver al menú" className="pressable grid h-11 w-11 place-items-center rounded-full bg-cream/5">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-tight">Finalizar pedido</h1>
          <p className="truncate text-xs text-muted">{business.name}</p>
        </div>
      </div>
    </header>
  );

  if (!hydrated) {
    return (
      <div style={style} className="min-h-dvh">
        {header}
        <div className="grid place-items-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-muted" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div style={style} className="min-h-dvh">
        {header}
        <div className="mx-auto grid max-w-md place-items-center px-6 py-24 text-center">
          <p className="text-xl font-extrabold">Tu pedido está vacío</p>
          <p className="mt-2 text-muted">
            {cartBusiness && !sameBusiness
              ? `Tienes productos de ${cartBusiness.name}. Un pedido es de un solo negocio.`
              : `Agrega algo del menú de ${business.name} para continuar.`}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link href={`/${business.slug}`} className="pressable inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 font-bold text-on-brand">
              Ver el menú de {business.name}
            </Link>
            {cartBusiness && !sameBusiness && (
              <Link href={`/${cartBusiness.slug}/pedido`} className="pressable inline-flex h-12 items-center justify-center rounded-full border border-line px-6 font-bold">
                Terminar el pedido de {cartBusiness.name}
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (accountLoading || !canOrder(account, mode)) {
    return (
      <div style={style} className="min-h-dvh">
        {header}
        {accountLoading ? (
          <div className="grid place-items-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-muted" />
          </div>
        ) : (
          <AccountGate account={account} mode={mode} next={`/${business.slug}/pedido`} />
        )}
      </div>
    );
  }

  const info = business.payment_info;
  const methods = business.accepted_payment_methods.length ? business.accepted_payment_methods : (["efectivo_cop"] as PaymentMethod[]);

  return (
    <div style={style} className="min-h-dvh">
      {header}
      <form onSubmit={submit} noValidate className="mx-auto max-w-2xl space-y-6 px-4 pb-40 pt-5 md:pb-16">
        {!business.is_open && (
          <p className="rounded-2xl bg-warning/15 px-4 py-3 text-sm font-semibold text-warning">
            {business.name} está cerrado ahora. Podrás hacer el pedido cuando abra.
          </p>
        )}

        <Section n={1} title="Tus datos">
          <Labeled label="Nombre" error={errors.name}>
            <input
              ref={(el) => {
                refs.current.name = el;
              }}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              autoComplete="name"
              placeholder="¿A nombre de quién?"
              className={cn(inputCls, errors.name ? "border-danger" : "border-line")}
            />
          </Labeled>
          <Labeled label="Teléfono" error={errors.phone} hint="Te escribimos por aquí si hace falta.">
            <input
              ref={(el) => {
                refs.current.phone = el;
              }}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0414 123 4567"
              className={cn(inputCls, errors.phone ? "border-danger" : "border-line")}
            />
          </Labeled>
        </Section>

        <Section n={2} title="¿A dónde lo llevamos?">
          {addresses.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-muted">Tus direcciones</p>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {addresses.map((a) => {
                  const on = a.address === form.address && (a.zone_id ?? "") === form.zone_id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => pickAddress(a)}
                      aria-pressed={on}
                      className={cn(
                        "pressable max-w-[220px] shrink-0 rounded-2xl border px-3 py-2 text-left transition-colors",
                        on ? "border-brand bg-brand/10" : "border-line bg-ink-2",
                      )}
                    >
                      <span className="block text-sm font-bold">{a.label}</span>
                      <span className="block truncate text-xs text-muted">{a.address}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div
            ref={(el) => {
              refs.current.zone_id = el;
            }}
          >
            <p className="mb-2 text-sm font-semibold text-muted">Zona</p>
            <div role="radiogroup" aria-label="Zona" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {zones.map((z) => {
                const on = z.id === form.zone_id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("zone_id", z.id)}
                    className={cn(
                      "pressable relative rounded-2xl border p-3 text-left transition-colors",
                      on ? "border-brand bg-brand/10" : errors.zone_id ? "border-danger/60 bg-ink-2" : "border-line bg-ink-2",
                    )}
                  >
                    <span className="block text-sm font-bold leading-tight">{z.name}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {formatPrice(z.delivery_fee)} · {z.eta_minutes} min
                    </span>
                    {on && (
                      <motion.span layoutId="zone-check" className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-brand text-on-brand">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </motion.span>
                    )}
                  </button>
                );
              })}
            </div>
            {errors.zone_id && <FieldError>{errors.zone_id}</FieldError>}
          </div>
          <Labeled label="Dirección" error={errors.address}>
            <input
              ref={(el) => {
                refs.current.address = el;
              }}
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              autoComplete="street-address"
              placeholder="Calle, carrera, número de casa"
              className={cn(inputCls, errors.address ? "border-danger" : "border-line")}
            />
          </Labeled>
          <Labeled label="Punto de referencia (opcional)">
            <input
              value={form.address_reference}
              onChange={(e) => set("address_reference", e.target.value)}
              placeholder="Ej. frente a la panadería, portón verde"
              className={cn(inputCls, "border-line")}
            />
          </Labeled>
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className={cn(
              "pressable flex h-12 w-full items-center justify-center gap-2 rounded-full border text-sm font-bold transition-colors",
              coords ? "border-success/50 bg-success/10 text-success" : "border-line text-cream hover:bg-cream/5",
            )}
          >
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : coords ? <Check className="h-4 w-4" /> : <LocateFixed className="h-4 w-4" />}
            {coords ? "Ubicación agregada" : "Agregar mi ubicación (opcional)"}
          </button>
          {!sameAsSaved && addresses.length < 8 && form.address.trim().length > 2 && (
            <label className="flex cursor-pointer items-center gap-3 text-sm text-muted">
              <input
                type="checkbox"
                checked={saveThisAddress}
                onChange={(e) => setSaveThisAddress(e.target.checked)}
                className="h-5 w-5 accent-[var(--brand-primary)]"
              />
              Guardar esta dirección para la próxima vez
            </label>
          )}
        </Section>

        <Section n={3} title="¿Cómo vas a pagar?">
          <div
            role="radiogroup"
            aria-label="Método de pago"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            ref={(el) => {
              refs.current.method = el;
            }}
          >
            {methods.map((m) => {
              const Icon = METHOD_ICON[m];
              const on = m === form.method;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("method", m)}
                  className={cn(
                    "pressable flex items-center gap-2.5 rounded-2xl border p-3 text-left text-sm font-bold transition-colors",
                    on ? "border-brand bg-brand/10" : "border-line bg-ink-2",
                  )}
                >
                  <Icon className={cn("h-5 w-5 shrink-0", on ? "text-brand" : "text-muted")} />
                  {PAYMENT_METHOD_LABEL[m]}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={form.method}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {form.method === "pago_movil" && info.pago_movil && (
                <PayDetails
                  title="Haz el pago móvil a:"
                  rows={[
                    ["Banco", info.pago_movil.bank],
                    ["Teléfono", info.pago_movil.phone],
                    ["Cédula / RIF", info.pago_movil.id_number],
                    ["Titular", info.pago_movil.holder],
                  ]}
                  amount={total}
                />
              )}
              {form.method === "zelle" && info.zelle && (
                <PayDetails title="Envía el Zelle a:" rows={[["Correo", info.zelle.email], ["Titular", info.zelle.holder]]} amount={total} />
              )}
              {form.method === "binance" && info.binance && (
                <PayDetails
                  title="Paga por Binance Pay a:"
                  rows={[
                    ["Pay ID", info.binance.pay_id],
                    ...(info.binance.email ? ([["Correo", info.binance.email]] as [string, string][]) : []),
                    ...(info.binance.holder ? ([["Titular", info.binance.holder]] as [string, string][]) : []),
                  ]}
                  amount={total}
                />
              )}
              {needsProof && (
                <div
                  ref={(el) => {
                    refs.current.hasProof = el;
                  }}
                >
                  <p className="mb-2 text-sm font-semibold text-muted">Captura del comprobante</p>
                  {proof ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-success/40 bg-success/5 p-3">
                      {proofPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={proofPreview} alt="Comprobante" className="h-16 w-16 rounded-xl object-cover" />
                      ) : (
                        <div className="grid h-16 w-16 place-items-center rounded-xl bg-ink text-xs font-bold text-muted">PDF</div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{proof.name}</p>
                        <p className="text-xs text-success">Listo para enviar</p>
                      </div>
                      <button type="button" aria-label="Quitar comprobante" onClick={() => setProof(null)} className="pressable grid h-10 w-10 place-items-center rounded-full bg-cream/5">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      className={cn(
                        "pressable flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-colors hover:bg-cream/5",
                        errors.hasProof ? "border-danger/70" : "border-line",
                      )}
                    >
                      <ImagePlus className="h-7 w-7 text-brand" />
                      <span className="text-sm font-bold">Subir captura</span>
                      <span className="text-xs text-muted">Foto o captura de pantalla del pago (máx. 8 MB)</span>
                      <input type="file" accept={PROOF_ACCEPT} className="sr-only" onChange={(e) => onProof(e.target.files?.[0])} />
                    </label>
                  )}
                  {errors.hasProof && <FieldError>{errors.hasProof}</FieldError>}
                </div>
              )}
              {isCash && (
                <Labeled label={CASH_HINT[form.method] ?? "¿Con cuánto pagas?"} error={errors.cash_change_for} hint="Así el repartidor lleva el vuelto justo.">
                  <input
                    ref={(el) => {
                      refs.current.cash_change_for = el;
                    }}
                    value={form.cash_change_for}
                    onChange={(e) => set("cash_change_for", e.target.value.replace(/[^\d.]/g, ""))}
                    inputMode="numeric"
                    placeholder={form.method === "efectivo_cop" ? `Ej. ${formatPrice(Math.ceil(total / 10000) * 10000 || 50000)}` : "Opcional"}
                    className={cn(inputCls, errors.cash_change_for ? "border-danger" : "border-line")}
                  />
                </Labeled>
              )}
            </motion.div>
          </AnimatePresence>
        </Section>

        <Section n={4} title="Tu pedido">
          <ul className="divide-y divide-line">
            {lines.map((i) => (
              <li key={i.key} className="flex items-center gap-3 py-3">
                <div className="relative h-12 w-12 shrink-0 rounded-xl" style={{ backgroundColor: i.color }}>
                  <div className="absolute inset-1">
                    <ProductArt src={i.imageUrl} emoji={i.emoji} alt="" sizes="48px" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight">
                    <span className="text-brand">{i.quantity}×</span> {i.name}
                  </p>
                  {i.options.length > 0 && <p className="truncate text-xs text-muted">{i.options.map((o) => o.name).join(" · ")}</p>}
                </div>
                <p className="shrink-0 text-sm font-bold tabular-nums">{formatPrice(unitPrice(i) * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <Labeled label="Nota para el negocio (opcional)">
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Ej. tocar el timbre, sin servilletas…"
              className="w-full resize-none rounded-2xl border border-line bg-ink-2 px-4 py-3 text-cream outline-none transition-colors placeholder:text-muted/70 focus:border-brand"
            />
          </Labeled>
          <dl className="space-y-2 rounded-2xl bg-ink-2 p-4 text-sm">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label={zone ? `Envío · ${zone.name}` : "Envío"} value={zone ? formatPrice(fee) : "Elige tu zona"} muted={!zone} />
            <div className="flex items-baseline justify-between border-t border-line pt-2">
              <dt className="font-bold">Total</dt>
              <dd className="text-2xl font-extrabold tabular-nums">{formatPrice(total)}</dd>
            </div>
          </dl>
          {belowMin && (
            <p className="rounded-2xl bg-warning/15 px-4 py-3 text-sm font-semibold text-warning">
              El pedido mínimo en {business.name} es de {formatPrice(business.min_order)}.{" "}
              <Link href={`/${business.slug}`} className="underline">
                Agregar más
              </Link>
            </p>
          )}
        </Section>

        <div className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line px-4 pt-3 md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none" style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}>
          <div className="mx-auto max-w-2xl space-y-2">
            <AnimatePresence>
              {submitError && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl bg-danger/15 px-4 py-3 text-sm font-semibold text-danger"
                >
                  {submitError}
                </motion.p>
              )}
            </AnimatePresence>
            <Button type="submit" size="lg" className="w-full" disabled={pending || !business.is_open || belowMin}>
              {pending ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Enviando pedido…
                </>
              ) : (
                <>Hacer pedido · {formatPrice(total)}</>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2.5 text-lg font-extrabold">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm text-on-brand">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Labeled({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      {children}
      {error ? <FieldError>{error}</FieldError> : hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 block text-xs font-semibold text-danger">
      {children}
    </motion.span>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", muted && "text-muted")}>{value}</dd>
    </div>
  );
}

function PayDetails({ title, rows, amount }: { title: string; rows: [string, string][]; amount: number }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (label: string, v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(label);
      navigator.vibrate?.(10);
      setTimeout(() => setCopied((c) => (c === label ? null : c)), 1500);
    } catch {
      /* sin portapapeles: el dato igual está a la vista */
    }
  };
  return (
    <div className="rounded-2xl border border-line bg-ink-2 p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="text-sm font-bold">{title}</p>
        <p className="text-sm font-extrabold text-brand">{formatPrice(amount)}</p>
      </div>
      <dl className="space-y-1">
        {rows.map(([label, v]) => (
          <div key={label} className="flex items-center gap-2">
            <dt className="w-24 shrink-0 text-xs text-muted">{label}</dt>
            <dd className="min-w-0 flex-1 truncate text-sm font-semibold">{v}</dd>
            <button
              type="button"
              onClick={() => copy(label, v)}
              aria-label={`Copiar ${label}`}
              className="pressable grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-cream/5 hover:text-cream"
            >
              {copied === label ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> El negocio verifica el pago antes de preparar tu pedido.
      </p>
    </div>
  );
}
