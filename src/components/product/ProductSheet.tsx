"use client";
import { Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { Sheet } from "@/components/ui/Sheet";
import { productEmoji } from "@/config/productVisuals";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product, ProductOption } from "@/types/domain";

export interface ProductSelection {
  options: ProductOption[];
  quantity: number;
  notes: string;
}

/** Detalle de producto: extras, cantidad y notas. Valida grupos obligatorios y máximos. */
export function ProductSheet({
  product,
  open,
  onClose,
  onConfirm,
}: {
  product: (Product & { options: ProductOption[] }) | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (sel: ProductSelection) => void;
}) {
  return (
    <Sheet open={open && !!product} onClose={onClose} title={product?.name ?? ""}>
      {product && <SheetBody key={product.id} product={product} onConfirm={onConfirm} />}
    </Sheet>
  );
}

function SheetBody({
  product,
  onConfirm,
}: {
  product: Product & { options: ProductOption[] };
  onConfirm: (sel: ProductSelection) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const groups = useMemo(() => {
    const map = new Map<string, ProductOption[]>();
    for (const o of product.options) map.set(o.group_name, [...(map.get(o.group_name) ?? []), o]);
    return [...map.entries()].map(([name, options]) => ({
      name,
      options,
      required: options.some((o) => o.is_required),
      max: Math.max(...options.map((o) => o.max_select)),
    }));
  }, [product.options]);

  const toggle = (group: (typeof groups)[number], id: string) =>
    setSelected((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      const inGroup = cur.filter((x) => group.options.some((o) => o.id === x));
      if (group.max === 1) return [...cur.filter((x) => !inGroup.includes(x)), id];
      if (inGroup.length >= group.max) return cur;
      return [...cur, id];
    });

  const chosen = product.options.filter((o) => selected.includes(o.id));
  const missing = groups.filter((g) => g.required && !g.options.some((o) => selected.includes(o.id)));
  const total = (product.price + chosen.reduce((s, o) => s + o.extra_price, 0)) * quantity;

  return (
    <div className="space-y-6 pb-2">
      <div className="relative mx-auto aspect-square w-48 rounded-full" style={{ backgroundColor: product.bg_color }}>
        <div className="absolute inset-4">
          <ProductArt src={product.image_cutout_url} emoji={productEmoji(product.product_type)} alt={product.name} sizes="200px" />
        </div>
      </div>
      <div>
        <p className="text-[15px] leading-relaxed text-muted">{product.description}</p>
        <p className="mt-2 text-xl font-extrabold">{formatPrice(product.price)}</p>
      </div>

      {groups.map((g) => (
        <fieldset key={g.name}>
          <legend className="mb-2 flex w-full items-center justify-between">
            <span className="font-extrabold">{g.name}</span>
            <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", g.required ? "bg-terracotta/15 text-terracotta" : "bg-cream/5 text-muted")}>
              {g.required ? "Obligatorio" : g.max > 1 ? `Hasta ${g.max}` : "Opcional"}
            </span>
          </legend>
          <div className="space-y-2">
            {g.options.map((o) => {
              const on = selected.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => toggle(g, o.id)}
                  aria-pressed={on}
                  className={cn(
                    "pressable flex min-h-12 w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition-colors",
                    on ? "border-terracotta bg-terracotta/10" : "border-line bg-ink",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className={cn("grid h-5 w-5 place-items-center border-2", g.max === 1 ? "rounded-full" : "rounded-md", on ? "border-terracotta bg-terracotta" : "border-cream/30")}>
                      {on && <span className={cn("h-2 w-2 bg-ink", g.max === 1 ? "rounded-full" : "rounded-sm")} />}
                    </span>
                    {o.name}
                  </span>
                  {o.extra_price > 0 && <span className="text-muted">+{formatPrice(o.extra_price)}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <label className="block">
        <span className="mb-2 block font-extrabold">Notas para la cocina</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value.slice(0, 300))}
          rows={2}
          placeholder="Ej. bien cocida, salsa aparte…"
          className="w-full resize-none rounded-2xl border border-line bg-ink px-4 py-3 outline-none focus:border-terracotta"
        />
      </label>

      <div className="sticky bottom-0 -mx-5 flex items-center gap-3 bg-ink-2 px-5 pt-2">
        <div className="flex h-14 items-center rounded-full bg-ink">
          <button type="button" aria-label="Menos" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="pressable grid h-14 w-12 place-items-center">
            <Minus className="h-5 w-5" />
          </button>
          <span className="w-6 text-center text-lg font-extrabold tabular-nums">{quantity}</span>
          <button type="button" aria-label="Más" onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="pressable grid h-14 w-12 place-items-center">
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <button
          type="button"
          disabled={missing.length > 0}
          onClick={() => onConfirm({ options: chosen, quantity, notes })}
          className="pressable flex h-14 flex-1 items-center justify-between rounded-full bg-terracotta px-6 font-extrabold text-ink disabled:opacity-50"
        >
          <span>{missing.length ? `Elige ${missing[0].name.toLowerCase()}` : "Agregar"}</span>
          <span>{formatPrice(total)}</span>
        </button>
      </div>
    </div>
  );
}
