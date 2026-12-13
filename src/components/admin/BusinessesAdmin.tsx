"use client";
import { ExternalLink, Pencil, Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { saveBusiness, type BusinessInput } from "@/app/admin/actions";
import { Sheet } from "@/components/ui/Sheet";
import { BUSINESS_CATEGORIES } from "@/config/businesses.seed";
import type { AdminAccount, AdminBusiness } from "@/lib/admin-types";
import { contrastRatio, readableOn } from "@/lib/colors";
import { formatPrice } from "@/lib/format";
import { cn, slugify } from "@/lib/utils";
import { AccountForm, AccountRow } from "./Accounts";
import { Field, inputCls, ResultNote, SaveButton, Switch, useAction } from "./ui";

type Theme = BusinessInput["theme"];
const NEW_THEME: Theme = { primary: "#E4572E", secondary: "#F6F1E7", accent: "#F2B705", background: "#0F0D0B", text: "#F6F1E7" };

export function BusinessesAdmin({ businesses, accounts }: { businesses: AdminBusiness[]; accounts: AdminAccount[] }) {
  const [editing, setEditing] = useState<AdminBusiness | "new" | null>(null);
  const [adding, setAdding] = useState<AdminBusiness | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {businesses.length} negocios · {businesses.filter((b) => b.is_active).length} visibles en la tienda
        </p>
        <button type="button" onClick={() => setEditing("new")} className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-brand px-5 font-extrabold text-on-brand">
          <Plus className="h-5 w-5" /> Nuevo negocio
        </button>
      </div>

      <ul className="grid gap-4 lg:grid-cols-2">
        {businesses.map((b) => {
          const staff = accounts.filter((a) => a.business_id === b.id);
          return (
            <li key={b.id} className={cn("rounded-[var(--radius-card)] bg-ink-2 p-4", !b.is_active && "opacity-70")}>
              <div className="flex items-center gap-3">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl font-display text-xl italic"
                  style={{ background: b.theme.primary, color: readableOn(b.theme.primary) }}
                >
                  {b.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.logo_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    b.name.charAt(0)
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{b.name}</p>
                  <p className="truncate text-xs text-muted">
                    /{b.slug} · {BUSINESS_CATEGORIES[b.category as keyof typeof BUSINESS_CATEGORIES]?.label ?? b.category} ·{" "}
                    {b.is_active ? (b.is_open ? "Abierto" : "Cerrado") : "Oculto"}
                  </p>
                </div>
                <Link href={`/${b.slug}`} target="_blank" aria-label={`Ver ${b.name} en la tienda`} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-cream/5">
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <button type="button" onClick={() => setEditing(b)} className="pressable inline-flex items-center gap-1.5 rounded-full bg-cream/5 px-3 py-2 text-sm font-semibold">
                  <Pencil className="h-4 w-4" /> Editar
                </button>
              </div>
              <p className="mt-3 text-xs text-muted">
                Comisión {b.commission_percent}%{b.monthly_fee > 0 ? ` + ${formatPrice(b.monthly_fee)} al mes` : ""}
              </p>
              <div className="mt-3 border-t border-line pt-2">
                {staff.length ? (
                  <ul className="divide-y divide-line">
                    {staff.map((a) => (
                      <AccountRow key={a.id} account={a} />
                    ))}
                  </ul>
                ) : (
                  <p className="py-2 text-sm text-warning">Sin cuenta: nadie puede entrar a su panel todavía.</p>
                )}
                <button type="button" onClick={() => setAdding(b)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                  <UserPlus className="h-4 w-4" /> Agregar cuenta (dueño o cocina)
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Nuevo negocio" : `Editar ${editing?.name ?? ""}`}>
        {editing && <BusinessForm key={editing === "new" ? "new" : editing.id} business={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      </Sheet>
      <Sheet open={!!adding} onClose={() => setAdding(null)} title={`Cuenta para ${adding?.name ?? ""}`}>
        {adding && <AccountForm key={adding.id} roles={["business_owner", "business_staff"]} businessId={adding.id} onDone={() => setAdding(null)} />}
      </Sheet>
    </div>
  );
}

function BusinessForm({ business, onClose }: { business: AdminBusiness | null; onClose: () => void }) {
  const [f, setF] = useState({
    name: business?.name ?? "",
    slug: business?.slug ?? "",
    category: business?.category ?? "hamburguesas",
    phone: business?.phone ?? "",
    commission_percent: String(business?.commission_percent ?? 10),
    monthly_fee: String(business?.monthly_fee ?? 0),
    is_active: business?.is_active ?? true,
    sort_order: String(business?.sort_order ?? 50),
  });
  const [theme, setTheme] = useState<Theme>(business ? pickTheme(business.theme) : NEW_THEME);
  const [slugTouched, setSlugTouched] = useState(!!business);
  const { pending, result, run } = useAction();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const lowContrast = contrastRatio(theme.text, theme.background) < 4.5;

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () =>
            saveBusiness({
              ...f,
              id: business?.id,
              theme,
              tagline: undefined,
              description: undefined,
              whatsapp: undefined,
              address: undefined,
            }),
          (r) => !business && r.id && setTimeout(onClose, 1500),
        );
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre">
          <input
            required
            value={f.name}
            onChange={(e) => setF((x) => ({ ...x, name: e.target.value, slug: slugTouched ? x.slug : slugify(e.target.value) }))}
            className={inputCls}
            placeholder="Ej. Pizzería La Grita"
          />
        </Field>
        <Field label="Dirección en la web" hint={`deaquiatumesa…/${f.slug || "nombre"}`}>
          <input
            required
            value={f.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setF((x) => ({ ...x, slug: slugify(e.target.value) }));
            }}
            className={inputCls}
          />
        </Field>
        <Field label="Categoría">
          <select value={f.category} onChange={set("category")} className={inputCls}>
            {Object.entries(BUSINESS_CATEGORIES).map(([k, c]) => (
              <option key={k} value={k}>
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Teléfono del negocio" hint="El dueño lo puede cambiar en sus Ajustes">
          <input value={f.phone} onChange={set("phone")} inputMode="tel" className={inputCls} />
        </Field>
        <Field label="Comisión (%)" hint="Sobre las ventas entregadas, sin delivery">
          <input type="number" min={0} max={100} step="0.5" value={f.commission_percent} onChange={set("commission_percent")} className={inputCls} />
        </Field>
        <Field label="Mensualidad (pesos)" hint="0 si no paga mensualidad">
          <input type="number" min={0} step="1000" value={f.monthly_fee} onChange={set("monthly_fee")} className={inputCls} />
        </Field>
        <Field label="Orden en la tienda" hint="Número más bajo = sale primero">
          <input type="number" min={0} max={999} value={f.sort_order} onChange={set("sort_order")} className={inputCls} />
        </Field>
        <div className="flex items-end pb-2">
          <Switch checked={f.is_active} onChange={(v) => setF((x) => ({ ...x, is_active: v }))} label="Visible en la tienda" hint="Apágalo para ocultarlo sin borrar nada" />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Colores de la marca</p>
        <div className="grid grid-cols-5 gap-2">
          {(
            [
              ["primary", "Principal"],
              ["accent", "Acento"],
              ["secondary", "Secundario"],
              ["background", "Fondo"],
              ["text", "Texto"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="text-center text-xs text-muted">
              <input
                type="color"
                value={theme[k]}
                onChange={(e) => setTheme((t) => ({ ...t, [k]: e.target.value.toUpperCase() }))}
                className="mb-1 h-12 w-full cursor-pointer rounded-xl border border-line bg-transparent"
                aria-label={`Color ${label}`}
              />
              {label}
            </label>
          ))}
        </div>
        {lowContrast && <p className="mt-2 text-xs font-semibold text-warning">El texto casi no se lee sobre ese fondo: elige colores con más contraste.</p>}
        <ThemePreview name={f.name || "Nombre del negocio"} theme={theme} />
        {business && (
          <p className="mt-2 text-xs text-muted">Las fotos, el logo y la portada animada los prepara el equipo y se cargan con el SQL del negocio.</p>
        )}
      </div>

      <ResultNote result={result} />
      <SaveButton pending={pending} className="w-full">
        {business ? "Guardar cambios" : "Crear negocio"}
      </SaveButton>
    </form>
  );
}

const pickTheme = (t: AdminBusiness["theme"]): Theme => ({
  primary: t.primary.toUpperCase(),
  secondary: t.secondary.toUpperCase(),
  accent: t.accent.toUpperCase(),
  background: t.background.toUpperCase(),
  text: t.text.toUpperCase(),
});

/** Vista previa en vivo: cómo se verán la tarjeta y los botones del negocio */
function ThemePreview({ name, theme }: { name: string; theme: Theme }) {
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-line" style={{ background: theme.background, color: theme.text }} aria-label="Vista previa">
      <div className="p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: theme.accent }}>
          ● Abierto
        </p>
        <p className="display mt-1 text-3xl">{name}</p>
        <p className="mt-1 text-sm opacity-75">Así se verá en la tienda y en su panel</p>
        <div className="mt-4 flex gap-2">
          <span className="rounded-full px-4 py-2 text-sm font-extrabold" style={{ background: theme.primary, color: readableOn(theme.primary) }}>
            Pedir ahora
          </span>
          <span className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: theme.secondary, color: theme.secondary }}>
            Ver menú
          </span>
        </div>
      </div>
      <div className="flex h-2">
        <span className="flex-1" style={{ background: theme.primary }} />
        <span className="flex-1" style={{ background: theme.accent }} />
        <span className="flex-1" style={{ background: theme.secondary }} />
      </div>
    </div>
  );
}
