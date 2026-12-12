"use client";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { Sheet } from "@/components/ui/Sheet";
import { productEmoji } from "@/config/productVisuals";
import { parseDbError } from "@/lib/errors";
import type { MenuCategory, MenuProduct, OptionDraft, ProductDraft } from "@/lib/menu/repo";
import { cn } from "@/lib/utils";

interface Group {
  key: string;
  name: string;
  is_required: boolean;
  max_select: number;
  items: { id?: string; name: string; extra_price: string }[];
}

const COLORS = ["#E4572E", "#F2B705", "#2E9E5B", "#3A7BD5", "#8E44AD", "#D6336C", "#EBC88C", "#1F1A17"];
/** Valores en inglés: los usa el ícono provisional y el prompt de la foto */
const TYPES: [string, string][] = [
  ["burger", "Hamburguesa"],
  ["pizza", "Pizza"],
  ["hot dog", "Perro caliente"],
  ["shawarma wrap", "Shawarma / árabe"],
  ["french fries", "Papas"],
  ["fried chicken", "Pollo"],
  ["arepa", "Arepa / criolla"],
  ["pasta", "Pasta"],
  ["cake", "Postre"],
  ["milkshake", "Batido"],
  ["soda bottle", "Refresco"],
  ["juice", "Jugo"],
  ["beer", "Cerveza"],
  ["cocktail", "Cóctel"],
  ["coffee", "Café"],
];

const toGroups = (p: MenuProduct | null): Group[] => {
  const map = new Map<string, Group>();
  for (const o of p?.options ?? []) {
    const g = map.get(o.group_name) ?? {
      key: crypto.randomUUID(),
      name: o.group_name,
      is_required: o.is_required,
      max_select: o.max_select,
      items: [],
    };
    g.items.push({ id: o.id, name: o.name, extra_price: String(o.extra_price || "") });
    map.set(o.group_name, g);
  }
  return [...map.values()];
};

const inputCls = "h-12 w-full rounded-2xl border border-line bg-ink px-4 text-cream outline-none focus:border-brand";

/** Crear / editar un producto con sus extras. */
export function ProductEditor({
  open,
  product,
  defaultCategoryId,
  categories,
  onClose,
  onSave,
  onDelete,
  onUpload,
}: {
  open: boolean;
  product: MenuProduct | null;
  defaultCategoryId: string;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (d: ProductDraft) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpload: (f: File) => Promise<string>;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [type, setType] = useState<string>("");
  const [color, setColor] = useState(COLORS[0]);
  const [featured, setFeatured] = useState(false);
  const [available, setAvailable] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [busy, setBusy] = useState<"save" | "delete" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(product?.name ?? "");
    setDescription(product?.description ?? "");
    setPrice(product ? String(product.price) : "");
    setCategoryId(product?.category_id ?? defaultCategoryId);
    setType(product?.product_type ?? "");
    setColor(product?.bg_color ?? COLORS[0]);
    setFeatured(product?.is_featured ?? false);
    setAvailable(product?.is_available ?? true);
    setImage(product?.image_cutout_url ?? null);
    setGroups(toGroups(product));
    setError(null);
    setConfirmDelete(false);
  }, [open, product, defaultCategoryId]);

  const updGroup = (key: string, patch: Partial<Group>) => setGroups((gs) => gs.map((g) => (g.key === key ? { ...g, ...patch } : g)));

  const save = async () => {
    const p = Number(price.replace(/[^\d]/g, ""));
    if (!name.trim()) return setError("Escribe el nombre del producto");
    if (!price.trim() || !Number.isFinite(p)) return setError("Escribe el precio");
    const options: OptionDraft[] = [];
    for (const g of groups) {
      const items = g.items.filter((i) => i.name.trim());
      if (!items.length) continue;
      if (!g.name.trim()) return setError("Ponle nombre a cada grupo de extras (ej. “Tamaño”)");
      for (const i of items) {
        options.push({
          id: i.id,
          group_name: g.name.trim(),
          name: i.name.trim(),
          extra_price: Number(i.extra_price.replace(/[^\d]/g, "")) || 0,
          is_required: g.is_required,
          max_select: Math.max(1, Math.min(g.max_select, items.length)),
        });
      }
    }
    setBusy("save");
    setError(null);
    try {
      await onSave({
        id: product?.id,
        name,
        description,
        price: p,
        category_id: categoryId || null,
        product_type: type || null,
        bg_color: color,
        is_featured: featured,
        is_available: available,
        image_cutout_url: image,
        options,
      });
      onClose();
    } catch (e) {
      setError(parseDbError(e).message);
    } finally {
      setBusy(null);
    }
  };

  const upload = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError("La imagen pesa más de 5 MB");
    setBusy("upload");
    setError(null);
    try {
      setImage(await onUpload(file));
    } catch (e) {
      setError(parseDbError(e).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={product ? "Editar producto" : "Nuevo producto"}
      footer={
        <div className="space-y-2">
          {error && <p className="rounded-2xl bg-danger/15 px-4 py-2.5 text-sm font-semibold text-danger">{error}</p>}
          <div className="flex gap-2">
            {product &&
              (confirmDelete ? (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={async () => {
                    setBusy("delete");
                    try {
                      await onDelete(product.id);
                      onClose();
                    } catch (e) {
                      setError(parseDbError(e).message);
                    } finally {
                      setBusy(null);
                    }
                  }}
                  className="pressable h-14 rounded-full bg-danger px-5 font-extrabold text-white"
                >
                  {busy === "delete" ? <Loader2 className="h-5 w-5 animate-spin" /> : "¿Borrar?"}
                </button>
              ) : (
                <button
                  type="button"
                  aria-label="Borrar producto"
                  onClick={() => setConfirmDelete(true)}
                  className="pressable grid h-14 w-14 shrink-0 place-items-center rounded-full bg-cream/5 text-danger"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              ))}
            <button
              type="button"
              disabled={!!busy}
              onClick={save}
              className="pressable flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-base font-extrabold text-on-brand disabled:opacity-50"
            >
              {busy === "save" && <Loader2 className="h-5 w-5 animate-spin" />} Guardar
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5 pb-4">
        {/* foto */}
        <div className="flex items-center gap-4">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-3xl" style={{ backgroundColor: color }}>
            <div className="absolute inset-2">
              <ProductArt src={image} emoji={productEmoji(type)} alt="" sizes="112px" />
            </div>
            {busy === "upload" && (
              <div className="absolute inset-0 grid place-items-center bg-black/50">
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="pressable flex h-11 cursor-pointer items-center gap-2 rounded-full bg-cream/5 px-4 text-sm font-bold">
              <ImagePlus className="h-4 w-4" /> {image ? "Cambiar foto" : "Subir foto"}
              <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
            </label>
            {image && (
              <button type="button" onClick={() => setImage(null)} className="block text-xs font-semibold text-muted hover:text-danger">
                Quitar foto
              </button>
            )}
            <p className="max-w-[16rem] text-xs text-muted">Mejor PNG sin fondo (el producto recortado). Hasta 5 MB.</p>
          </div>
        </div>

        <Field label="Nombre">
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ej. Perro Fatness" />
        </Field>
        <Field label="Descripción">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-2xl border border-line bg-ink px-4 py-3 text-cream outline-none focus:border-brand"
            placeholder="Qué lleva, en pocas palabras"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Precio (pesos)">
            <input value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" className={inputCls} placeholder="24000" />
          </Field>
          <Field label="Categoría">
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
              {categories
                .filter((c) => c.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </Field>
        </div>
        <Field label="Tipo (para el ícono y el prompt de la foto)">
          <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
            <option value="">Otro</option>
            {type && !TYPES.some(([v]) => v === type) && <option value={type}>Actual ({productEmoji(type)})</option>}
            {TYPES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Color de fondo">
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                onClick={() => setColor(c)}
                className={cn("h-10 w-10 rounded-full ring-offset-2 ring-offset-ink-2", color.toLowerCase() === c.toLowerCase() && "ring-2 ring-cream")}
                style={{ backgroundColor: c }}
              />
            ))}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Otro color" className="h-10 w-12 cursor-pointer rounded-lg bg-transparent" />
          </div>
        </Field>
        <div className="grid gap-2">
          <Toggle label="Disponible" hint="Apágalo cuando se acabe" checked={available} onChange={setAvailable} />
          <Toggle label="Destacado" hint="Sale en el carrusel principal del negocio" checked={featured} onChange={setFeatured} />
        </div>

        {/* extras */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-extrabold">Extras y opciones</p>
            <button
              type="button"
              onClick={() =>
                setGroups((gs) => [...gs, { key: crypto.randomUUID(), name: "", is_required: false, max_select: 1, items: [{ name: "", extra_price: "" }] }])
              }
              className="pressable flex h-10 items-center gap-1 rounded-full bg-cream/5 px-3 text-sm font-bold"
            >
              <Plus className="h-4 w-4" /> Grupo
            </button>
          </div>
          {!groups.length && <p className="text-sm text-muted">Ej. “Tamaño” (obligatorio, elige 1) o “Adicionales” (hasta 3).</p>}
          <div className="space-y-3">
            {groups.map((g) => (
              <div key={g.key} className="space-y-2 rounded-2xl bg-ink p-3">
                <div className="flex gap-2">
                  <input value={g.name} onChange={(e) => updGroup(g.key, { name: e.target.value })} placeholder="Nombre del grupo" className={cn(inputCls, "h-11 bg-ink-2")} />
                  <button
                    type="button"
                    aria-label="Quitar grupo"
                    onClick={() => setGroups((gs) => gs.filter((x) => x.key !== g.key))}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={g.is_required} onChange={(e) => updGroup(g.key, { is_required: e.target.checked })} className="h-5 w-5 accent-[var(--brand-primary)]" />
                    Obligatorio
                  </label>
                  <label className="flex items-center gap-2">
                    Elige hasta
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={g.max_select}
                      onChange={(e) => updGroup(g.key, { max_select: Math.max(1, Number(e.target.value) || 1) })}
                      className="h-9 w-16 rounded-xl border border-line bg-ink-2 px-2 text-center"
                    />
                  </label>
                </div>
                {g.items.map((it, k) => (
                  <div key={k} className="flex gap-2">
                    <input
                      value={it.name}
                      onChange={(e) => updGroup(g.key, { items: g.items.map((x, j) => (j === k ? { ...x, name: e.target.value } : x)) })}
                      placeholder="Opción"
                      className={cn(inputCls, "h-11 flex-1 bg-ink-2")}
                    />
                    <input
                      value={it.extra_price}
                      onChange={(e) =>
                        updGroup(g.key, { items: g.items.map((x, j) => (j === k ? { ...x, extra_price: e.target.value.replace(/[^\d]/g, "") } : x)) })
                      }
                      inputMode="numeric"
                      placeholder="+$0"
                      className={cn(inputCls, "h-11 w-24 bg-ink-2 px-3")}
                    />
                    <button
                      type="button"
                      aria-label="Quitar opción"
                      onClick={() => updGroup(g.key, { items: g.items.filter((_, j) => j !== k) })}
                      className="grid h-11 w-9 shrink-0 place-items-center text-muted hover:text-danger"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => updGroup(g.key, { items: [...g.items, { name: "", extra_price: "" }] })}
                  className="text-sm font-bold text-brand"
                >
                  + Agregar opción
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      {children}
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="pressable flex w-full items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <Switch checked={checked} />
    </button>
  );
}

export function Switch({ checked }: { checked: boolean }) {
  return (
    <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-success" : "bg-cream/15")}>
      <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200", checked ? "left-6" : "left-1")} />
    </span>
  );
}
