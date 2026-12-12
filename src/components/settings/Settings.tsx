"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Minus, Plus, Trash2, UserPlus, X } from "lucide-react";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { Switch } from "@/components/menu/ProductEditor";
import { useDemoBusiness } from "@/hooks/useDemoBusiness";
import { parseDbError } from "@/lib/errors";
import { formatPrice, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { saveSettings, type BusinessSettings } from "@/lib/settings/repo";
import { cn } from "@/lib/utils";

export interface StaffState {
  error?: string;
  ok?: string;
}
export interface StaffActions {
  create: (prev: StaffState, fd: FormData) => Promise<StaffState>;
  remove: (id: string) => Promise<StaffState>;
}
import { PAYMENT_METHODS, type Business, type DayKey, type OpeningHours, type PaymentInfo, type PaymentMethod } from "@/types/domain";

const DAYS: [DayKey, string][] = [
  ["mon", "Lunes"],
  ["tue", "Martes"],
  ["wed", "Miércoles"],
  ["thu", "Jueves"],
  ["fri", "Viernes"],
  ["sat", "Sábado"],
  ["sun", "Domingo"],
];
const inputCls = "h-12 w-full rounded-2xl border border-line bg-ink px-4 text-cream outline-none focus:border-brand";

const pick = (b: Business): BusinessSettings => ({
  is_open: b.is_open,
  opening_hours: b.opening_hours ?? {},
  avg_prep_minutes: b.avg_prep_minutes,
  min_order: b.min_order,
  phone: b.phone,
  whatsapp: b.whatsapp,
  address: b.address,
  payment_info: b.payment_info ?? {},
  accepted_payment_methods: b.accepted_payment_methods ?? [],
});

/** Configuración del negocio: abierto/cerrado, horarios, tiempos, contacto, pagos y usuarios de cocina. */
export function Settings({
  business: initialBusiness,
  staff,
  demo,
  onSaved,
  staffActions,
}: {
  business: Business;
  staff: { id: string; name: string; email: string | null }[];
  demo: boolean;
  onSaved?: () => Promise<void>;
  staffActions?: StaffActions;
}) {
  const business = useDemoBusiness(initialBusiness);
  const saved = useMemo(() => pick(business), [business]);
  const [s, setS] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  useEffect(() => setS(saved), [saved]);

  const dirty = JSON.stringify({ ...s, is_open: saved.is_open }) !== JSON.stringify(saved);
  const flash = (text: string, error = false) => {
    setToast({ text, error });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 2800);
  };

  const persist = async (patch: Partial<BusinessSettings>, ok: string) => {
    setBusy(true);
    try {
      await saveSettings(business.id, patch);
      onSaved?.().catch(() => {});
      flash(ok);
      return true;
    } catch (e) {
      flash(parseDbError(e).message, true);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleOpen = async () => {
    const next = !s.is_open;
    setS((x) => ({ ...x, is_open: next }));
    navigator.vibrate?.(15);
    if (!(await persist({ is_open: next }, next ? "¡Abierto! Ya recibes pedidos" : "Cerrado: la tienda no acepta pedidos"))) {
      setS((x) => ({ ...x, is_open: !next }));
    }
  };

  const validate = (): string | null => {
    if (!s.accepted_payment_methods.length) return "Activa al menos un método de pago";
    const pm = s.payment_info.pago_movil;
    if (s.accepted_payment_methods.includes("pago_movil") && !(pm?.bank && pm.phone && pm.id_number && pm.holder)) return "Completa los datos de pago móvil";
    if (s.accepted_payment_methods.includes("zelle") && !(s.payment_info.zelle?.email && s.payment_info.zelle.holder)) return "Completa los datos de Zelle";
    if (s.accepted_payment_methods.includes("binance") && !s.payment_info.binance?.pay_id) return "Escribe tu Binance Pay ID";
    for (const [, ranges] of Object.entries(s.opening_hours)) for (const [a, b] of ranges ?? []) if (!a || !b) return "Revisa los horarios";
    return null;
  };

  const save = async () => {
    const err = validate();
    if (err) return flash(err, true);
    const { is_open: _ignored, ...rest } = s;
    void _ignored;
    await persist(rest, "Ajustes guardados");
  };

  const setDay = (d: DayKey, ranges: [string, string][]) => setS((x) => ({ ...x, opening_hours: { ...x.opening_hours, [d]: ranges } as OpeningHours }));
  const setPay = <K extends keyof PaymentInfo>(k: K, patch: Partial<NonNullable<PaymentInfo[K]>>) =>
    setS((x) => ({ ...x, payment_info: { ...x.payment_info, [k]: { ...(x.payment_info[k] ?? {}), ...patch } } }));
  const toggleMethod = (m: PaymentMethod) =>
    setS((x) => ({
      ...x,
      accepted_payment_methods: x.accepted_payment_methods.includes(m)
        ? x.accepted_payment_methods.filter((y) => y !== m)
        : PAYMENT_METHODS.filter((y) => y === m || x.accepted_payment_methods.includes(y)),
    }));

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-32">
      <h1 className="display text-4xl md:text-5xl">Ajustes</h1>

      {/* abierto / cerrado */}
      <button
        type="button"
        role="switch"
        aria-checked={s.is_open}
        onClick={toggleOpen}
        disabled={busy}
        className={cn(
          "pressable relative flex w-full items-center gap-5 overflow-hidden rounded-[var(--radius-card)] p-6 text-left transition-colors duration-300",
          s.is_open ? "bg-success text-ink" : "bg-ink-2 text-cream",
        )}
      >
        <span className={cn("relative h-14 w-24 shrink-0 rounded-full transition-colors", s.is_open ? "bg-ink/20" : "bg-cream/10")}>
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className={cn("absolute top-1.5 h-11 w-11 rounded-full shadow-lg", s.is_open ? "right-1.5 bg-ink" : "left-1.5 bg-cream/70")}
          />
        </span>
        <span>
          <span className="block text-3xl font-extrabold">{s.is_open ? "Abierto" : "Cerrado"}</span>
          <span className="block text-sm font-semibold opacity-75">
            {s.is_open ? "Recibes pedidos. Toca para cerrar." : "La tienda no acepta pedidos. Toca para abrir."}
          </span>
        </span>
      </button>

      <Card title="Horario" hint="Se muestra a los clientes. Abrir y cerrar lo haces con el botón de arriba.">
        <div className="divide-y divide-line">
          {DAYS.map(([d, label]) => {
            const ranges = (s.opening_hours[d] ?? []) as [string, string][];
            const open = ranges.length > 0;
            return (
              <div key={d} className="flex flex-wrap items-center gap-3 py-3">
                <button type="button" role="switch" aria-checked={open} aria-label={`${label}: ${open ? "abre" : "cerrado"}`} onClick={() => setDay(d, open ? [] : [["12:00", "22:00"]])} className="flex w-36 items-center gap-3">
                  <Switch checked={open} />
                  <span className="font-bold">{label}</span>
                </button>
                {open ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {ranges.map(([a, b], i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <input type="time" value={a} aria-label={`${label} abre`} onChange={(e) => setDay(d, ranges.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} className="h-10 rounded-xl border border-line bg-ink px-2 tabular-nums" />
                        <span className="text-muted">a</span>
                        <input type="time" value={b} aria-label={`${label} cierra`} onChange={(e) => setDay(d, ranges.map((r, j) => (j === i ? [r[0], e.target.value] : r)))} className="h-10 rounded-xl border border-line bg-ink px-2 tabular-nums" />
                        {ranges.length > 1 && (
                          <button type="button" aria-label="Quitar turno" onClick={() => setDay(d, ranges.filter((_, j) => j !== i))} className="grid h-9 w-9 place-items-center text-muted hover:text-danger">
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </span>
                    ))}
                    {ranges.length < 2 && (
                      <button type="button" onClick={() => setDay(d, [...ranges, ["18:00", "22:00"]])} className="text-sm font-bold text-brand">
                        + turno
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-muted">Cerrado</span>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Pedidos">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-sm font-semibold text-muted">Tiempo promedio de preparación</p>
            <div className="flex items-center gap-2">
              <Stepper label="Menos" onClick={() => setS((x) => ({ ...x, avg_prep_minutes: Math.max(5, x.avg_prep_minutes - 5) }))}>
                <Minus className="h-5 w-5" />
              </Stepper>
              <span className="w-24 text-center text-2xl font-extrabold tabular-nums">{s.avg_prep_minutes} min</span>
              <Stepper label="Más" onClick={() => setS((x) => ({ ...x, avg_prep_minutes: Math.min(120, x.avg_prep_minutes + 5) }))}>
                <Plus className="h-5 w-5" />
              </Stepper>
            </div>
          </div>
          <Field label="Pedido mínimo (pesos)" hint={s.min_order ? `Ahora: ${formatPrice(s.min_order)}` : "Sin mínimo"}>
            <input
              inputMode="numeric"
              value={s.min_order ? String(s.min_order) : ""}
              onChange={(e) => setS((x) => ({ ...x, min_order: Number(e.target.value.replace(/\D/g, "")) || 0 }))}
              placeholder="0"
              className={inputCls}
            />
          </Field>
        </div>
      </Card>

      <Card title="Contacto">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono">
            <input type="tel" value={s.phone ?? ""} onChange={(e) => setS((x) => ({ ...x, phone: e.target.value || null }))} className={inputCls} placeholder="0414 000 0000" />
          </Field>
          <Field label="WhatsApp">
            <input type="tel" value={s.whatsapp ?? ""} onChange={(e) => setS((x) => ({ ...x, whatsapp: e.target.value || null }))} className={inputCls} placeholder="0414 000 0000" />
          </Field>
          <Field label="Dirección" className="sm:col-span-2">
            <input value={s.address ?? ""} onChange={(e) => setS((x) => ({ ...x, address: e.target.value || null }))} className={inputCls} placeholder="Calle, sector, La Grita" />
          </Field>
        </div>
      </Card>

      <Card title="Pagos" hint="Lo que actives aparece en el checkout. Los datos se muestran al cliente para que te pague.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PAYMENT_METHODS.map((m) => {
            const on = s.accepted_payment_methods.includes(m);
            return (
              <button
                key={m}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggleMethod(m)}
                className={cn("pressable flex items-center justify-between gap-2 rounded-2xl border p-3 text-left text-sm font-bold", on ? "border-brand bg-brand/10" : "border-line bg-ink")}
              >
                {PAYMENT_METHOD_LABEL[m]}
                <Switch checked={on} />
              </button>
            );
          })}
        </div>
        <AnimatePresence initial={false}>
          {s.accepted_payment_methods.includes("pago_movil") && (
            <PayBlock key="pm" title="Pago móvil">
              <Field label="Banco">
                <input value={s.payment_info.pago_movil?.bank ?? ""} onChange={(e) => setPay("pago_movil", { bank: e.target.value })} className={inputCls} placeholder="Banco de Venezuela (0102)" />
              </Field>
              <Field label="Teléfono">
                <input type="tel" value={s.payment_info.pago_movil?.phone ?? ""} onChange={(e) => setPay("pago_movil", { phone: e.target.value })} className={inputCls} placeholder="0414 000 0000" />
              </Field>
              <Field label="Cédula o RIF">
                <input value={s.payment_info.pago_movil?.id_number ?? ""} onChange={(e) => setPay("pago_movil", { id_number: e.target.value })} className={inputCls} placeholder="V-12.345.678" />
              </Field>
              <Field label="Titular">
                <input value={s.payment_info.pago_movil?.holder ?? ""} onChange={(e) => setPay("pago_movil", { holder: e.target.value })} className={inputCls} />
              </Field>
            </PayBlock>
          )}
          {s.accepted_payment_methods.includes("zelle") && (
            <PayBlock key="zelle" title="Zelle">
              <Field label="Correo">
                <input type="email" value={s.payment_info.zelle?.email ?? ""} onChange={(e) => setPay("zelle", { email: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Titular">
                <input value={s.payment_info.zelle?.holder ?? ""} onChange={(e) => setPay("zelle", { holder: e.target.value })} className={inputCls} />
              </Field>
            </PayBlock>
          )}
          {s.accepted_payment_methods.includes("binance") && (
            <PayBlock key="binance" title="Binance Pay">
              <Field label="Pay ID">
                <input value={s.payment_info.binance?.pay_id ?? ""} onChange={(e) => setPay("binance", { pay_id: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Correo (opcional)">
                <input type="email" value={s.payment_info.binance?.email ?? ""} onChange={(e) => setPay("binance", { email: e.target.value })} className={inputCls} />
              </Field>
            </PayBlock>
          )}
        </AnimatePresence>
      </Card>

      <StaffCard staff={staff} demo={demo || !staffActions} actions={staffActions} />

      {/* barra de guardar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: "spring", stiffness: 400, damping: 36 }}
            className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line px-4 pt-3"
            style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
          >
            <div className="mx-auto flex max-w-3xl gap-2">
              <button type="button" onClick={() => setS(saved)} className="pressable h-14 rounded-full bg-cream/5 px-5 font-bold">
                Descartar
              </button>
              <button type="button" disabled={busy} onClick={save} className="pressable flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-base font-extrabold text-on-brand disabled:opacity-50">
                {busy && <Loader2 className="h-5 w-5 animate-spin" />} Guardar cambios
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed inset-x-4 top-[calc(16px+env(safe-area-inset-top))] z-[70] mx-auto max-w-md rounded-2xl px-5 py-4 text-center font-bold shadow-[var(--shadow-float)]",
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

function StaffCard({
  staff,
  demo,
  actions,
}: {
  staff: { id: string; name: string; email: string | null }[];
  demo: boolean;
  actions?: StaffActions;
}) {
  const noop = async (): Promise<StaffState> => ({ error: "No disponible" });
  const [state, action, pending] = useActionState<StaffState, FormData>(actions?.create ?? noop, {});
  const [removing, startRemove] = useTransition();
  const [removeMsg, setRemoveMsg] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    if (state.ok) setAdding(false);
  }, [state]);

  return (
    <Card title="Usuarios de cocina" hint="Entran solo a la pantalla de cocina: ven y atienden pedidos, y pueden marcar productos agotados. No ven precios ni ajustes.">
      {demo ? (
        <p className="rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning">En modo demo no se crean usuarios. Al conectar Supabase podrás darle acceso a tu cocinero o cajero.</p>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {staff.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{u.name}</p>
                  <p className="truncate text-xs text-muted">{u.email ?? "—"}</p>
                </div>
                <button
                  type="button"
                  disabled={removing}
                  onClick={() =>
                    startRemove(async () => {
                      const r = await (actions?.remove ?? noop)(u.id);
                      setRemoveMsg(r.error ?? r.ok ?? null);
                    })
                  }
                  className="pressable flex h-10 items-center gap-1.5 rounded-full bg-cream/5 px-3 text-sm font-bold text-danger"
                >
                  <Trash2 className="h-4 w-4" /> Quitar acceso
                </button>
              </li>
            ))}
            {!staff.length && <li className="py-3 text-sm text-muted">Todavía no hay usuarios de cocina.</li>}
          </ul>
          {removeMsg && <p className="mt-2 text-sm text-muted">{removeMsg}</p>}
          {adding ? (
            <form action={action} className="mt-4 grid gap-3 rounded-2xl bg-ink p-4 sm:grid-cols-3">
              <input name="full_name" placeholder="Nombre" required className={inputCls} />
              <input name="email" type="email" placeholder="Correo" required className={inputCls} />
              <input name="password" type="password" placeholder="Contraseña (8+)" required minLength={8} className={inputCls} />
              {state.error && <p className="text-sm font-semibold text-danger sm:col-span-3">{state.error}</p>}
              <div className="flex gap-2 sm:col-span-3">
                <button type="button" onClick={() => setAdding(false)} className="pressable h-12 rounded-full bg-cream/5 px-5 font-bold">
                  Cancelar
                </button>
                <button disabled={pending} className="pressable flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand font-bold text-on-brand">
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />} Crear acceso
                </button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setAdding(true)} className="pressable mt-3 flex h-12 items-center gap-2 rounded-full bg-cream/5 px-4 font-bold">
              <UserPlus className="h-4 w-4" /> Agregar usuario de cocina
            </button>
          )}
          {state.ok && <p className="mt-2 text-sm font-semibold text-success">{state.ok}</p>}
        </>
      )}
    </Card>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-[var(--radius-card)] bg-ink-2 p-5">
      <div>
        <h2 className="text-xl font-extrabold">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

function PayBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="mt-2 grid gap-3 rounded-2xl bg-ink p-4 sm:grid-cols-2">
        <p className="font-extrabold sm:col-span-2">{title}</p>
        {children}
      </div>
    </motion.div>
  );
}

function Stepper({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="pressable grid h-12 w-12 place-items-center rounded-full bg-cream/5">
      {children}
    </button>
  );
}
