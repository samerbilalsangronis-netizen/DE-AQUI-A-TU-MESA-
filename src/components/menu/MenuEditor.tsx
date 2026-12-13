"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, Reorder, useDragControls } from "framer-motion";
import { Check, GripVertical, Loader2, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { productEmoji } from "@/config/productVisuals";
import { parseDbError } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { createMenuRepo, type MenuCategory, type MenuProduct } from "@/lib/menu/repo";
import { normalize } from "@/lib/search/match";
import { cn } from "@/lib/utils";
import type { LightingMood } from "@/lib/imagePrompt";
import { MenuImport } from "./MenuImport";
import { ProductEditor, Switch } from "./ProductEditor";

/** Gestión del menú: categorías y productos con arrastrar para ordenar, agotado rápido y editor. */
export function MenuEditor({
  businessId,
  businessName,
  mood,
  initial,
  onSaved,
  embedded,
}: {
  /** Dentro de otra página que ya tiene título */
  embedded?: boolean;
  businessId: string;
  businessName: string;
  mood?: LightingMood;
  initial: MenuCategory[];
  /** Para refrescar la tienda (revalida la página pública del negocio) */
  onSaved?: () => Promise<void>;
}) {
  const repo = useMemo(() => createMenuRepo(businessId, initial), [businessId, initial]);
  const qc = useQueryClient();
  const key = useMemo(() => ["menu", businessId], [businessId]);
  const { data: cats = initial, isFetching } = useQuery({ queryKey: key, queryFn: () => repo.load(), staleTime: 0 });

  const [editing, setEditing] = useState<{ product: MenuProduct | null; categoryId: string } | null>(null);
  const [newCat, setNewCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);

  const flash = (text: string, error = false) => {
    setToast({ text, error });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 2800);
  };
  const mutate = async (fn: () => Promise<void>, ok?: string) => {
    try {
      await fn();
      await qc.invalidateQueries({ queryKey: key });
      onSaved?.().catch(() => {});
      if (ok) flash(ok);
    } catch (e) {
      flash(parseDbError(e).message, true);
      await qc.invalidateQueries({ queryKey: key });
      throw e;
    }
  };

  const setLocal = (next: MenuCategory[]) => qc.setQueryData(key, next);

  const query = normalize(q);
  const filtered = query
    ? cats.map((c) => ({ ...c, products: c.products.filter((p) => normalize(p.name).includes(query)) })).filter((c) => c.products.length)
    : cats;
  const total = cats.reduce((s, c) => s + c.products.length, 0);
  const soldOut = cats.reduce((s, c) => s + c.products.filter((p) => !p.is_available).length, 0);

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          {!embedded && <h1 className="display text-4xl md:text-5xl">Menú</h1>}
          <p className="mt-1 text-sm text-muted">
            {total} productos · {soldOut ? `${soldOut} agotados` : "todo disponible"}
            {isFetching && <Loader2 className="ml-2 inline h-3.5 w-3.5 animate-spin" />}
          </p>
        </div>
        <label className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar producto"
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-10 pr-4 outline-none focus:border-brand"
          />
        </label>
        <MenuImport repo={repo} onDone={(msg) => mutate(async () => {}, msg)} />
        <button
          type="button"
          onClick={() => setNewCat("")}
          className="pressable flex h-12 items-center gap-2 rounded-full bg-cream/5 px-4 font-bold"
        >
          <Plus className="h-4 w-4" /> Categoría
        </button>
      </div>

      <AnimatePresence>
        {newCat !== null && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={async (e) => {
              e.preventDefault();
              await mutate(() => repo.saveCategory({ name: newCat }), "Categoría creada").then(() => setNewCat(null), () => {});
            }}
            className="flex gap-2 rounded-2xl bg-ink-2 p-3"
          >
            <input
              autoFocus
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="Nombre (ej. Bebidas)"
              className="h-12 flex-1 rounded-xl border border-line bg-ink px-4 outline-none focus:border-brand"
            />
            <button className="pressable h-12 rounded-xl bg-brand px-5 font-bold text-on-brand">Crear</button>
            <button type="button" onClick={() => setNewCat(null)} aria-label="Cancelar" className="grid h-12 w-12 place-items-center rounded-xl bg-cream/5">
              <X className="h-5 w-5" />
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {query ? (
        <div className="space-y-4">
          {filtered.map((c) => (
            <CategoryBlock key={c.id} cat={c} draggable={false} repo={repo} mutate={mutate} onEdit={setEditing} />
          ))}
          {!filtered.length && <p className="py-10 text-center text-muted">Ningún producto se llama así.</p>}
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={cats}
          onReorder={(next) => setLocal(next)}
          className="space-y-4"
          as="div"
        >
          {cats.map((c) => (
            <SortableCategory
              key={c.id || "loose"}
              cat={c}
              onDrop={() => mutate(() => repo.reorderCategories((qc.getQueryData<MenuCategory[]>(key) ?? cats).filter((x) => x.id).map((x) => x.id)), "Orden guardado")}
              repo={repo}
              mutate={mutate}
              onEdit={setEditing}
              onReorderProducts={(products) => setLocal(cats.map((x) => (x.id === c.id ? { ...x, products } : x)))}
              onDropProduct={() => {
                const cur = (qc.getQueryData<MenuCategory[]>(key) ?? cats).find((x) => x.id === c.id);
                if (cur) mutate(() => repo.reorderProducts(cur.products.map((p) => p.id)), "Orden guardado").catch(() => {});
              }}
            />
          ))}
        </Reorder.Group>
      )}

      {!cats.length && (
        <div className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center">
          <p className="font-bold">Tu menú está vacío</p>
          <p className="mt-1 text-sm text-muted">Crea una categoría (ej. “Hamburguesas”) y agrega productos.</p>
        </div>
      )}

      <ProductEditor
        open={!!editing}
        product={editing?.product ?? null}
        defaultCategoryId={editing?.categoryId ?? cats[0]?.id ?? ""}
        categories={cats}
        onClose={() => setEditing(null)}
        onSave={(d) => mutate(() => repo.saveProduct(d), d.id ? "Producto guardado" : "Producto creado")}
        onDelete={(id) => mutate(() => repo.deleteProduct(id), "Producto borrado")}
        onUpload={(f) => repo.uploadImage(f)}
        businessName={businessName}
        mood={mood}
        onPromptCopied={(id, t) => repo.setImagePrompt(id, t).then(() => qc.invalidateQueries({ queryKey: key }), () => {})}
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

type Mutate = (fn: () => Promise<void>, ok?: string) => Promise<void>;
type Repo = ReturnType<typeof createMenuRepo>;

function SortableCategory({
  cat,
  onDrop,
  onReorderProducts,
  onDropProduct,
  ...rest
}: {
  cat: MenuCategory;
  onDrop: () => void;
  onReorderProducts: (p: MenuProduct[]) => void;
  onDropProduct: () => void;
  repo: Repo;
  mutate: Mutate;
  onEdit: (e: { product: MenuProduct | null; categoryId: string }) => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={cat} dragListener={false} dragControls={controls} onDragEnd={onDrop} as="div" className="relative">
      <CategoryBlock
        cat={cat}
        draggable={!!cat.id}
        handle={(e) => controls.start(e)}
        onReorderProducts={onReorderProducts}
        onDropProduct={onDropProduct}
        {...rest}
      />
    </Reorder.Item>
  );
}

function CategoryBlock({
  cat,
  draggable,
  handle,
  repo,
  mutate,
  onEdit,
  onReorderProducts,
  onDropProduct,
}: {
  cat: MenuCategory;
  draggable: boolean;
  handle?: (e: React.PointerEvent) => void;
  repo: Repo;
  mutate: Mutate;
  onEdit: (e: { product: MenuProduct | null; categoryId: string }) => void;
  onReorderProducts?: (p: MenuProduct[]) => void;
  onDropProduct?: () => void;
}) {
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setConfirm(false), [cat.products.length]);

  return (
    <section className="overflow-hidden rounded-[var(--radius-card)] bg-ink-2">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        {draggable && handle && (
          <button
            type="button"
            aria-label={`Mover categoría ${cat.name}`}
            onPointerDown={handle}
            className="grid h-10 w-8 shrink-0 cursor-grab touch-none place-items-center text-muted active:cursor-grabbing"
          >
            <GripVertical className="h-5 w-5" />
          </button>
        )}
        {renaming !== null ? (
          <form
            className="flex flex-1 gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              await mutate(() => repo.saveCategory({ id: cat.id, name: renaming }), "Categoría renombrada").then(() => setRenaming(null), () => {});
            }}
          >
            <input autoFocus value={renaming} onChange={(e) => setRenaming(e.target.value)} className="h-10 flex-1 rounded-xl border border-line bg-ink px-3 font-bold outline-none focus:border-brand" />
            <button aria-label="Guardar nombre" className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-on-brand">
              <Check className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Cancelar" onClick={() => setRenaming(null)} className="grid h-10 w-10 place-items-center rounded-xl bg-cream/5">
              <X className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <>
            <h2 className="min-w-0 flex-1 text-lg font-extrabold leading-tight">
              {cat.name} <span className="whitespace-nowrap text-sm font-semibold text-muted">· {cat.products.length}</span>
            </h2>
            {cat.id && (
              <>
                <IconBtn label="Renombrar" onClick={() => setRenaming(cat.name)}>
                  <Pencil className="h-4 w-4" />
                </IconBtn>
                {confirm ? (
                  <button
                    type="button"
                    onClick={() => mutate(() => repo.deleteCategory(cat.id), "Categoría borrada").catch(() => setConfirm(false))}
                    className="h-10 rounded-full bg-danger px-3 text-sm font-bold text-white"
                  >
                    ¿Borrar?
                  </button>
                ) : (
                  <IconBtn label="Borrar categoría" onClick={() => setConfirm(true)} danger>
                    <Trash2 className="h-4 w-4" />
                  </IconBtn>
                )}
                <button
                  type="button"
                  onClick={() => onEdit({ product: null, categoryId: cat.id })}
                  aria-label={`Agregar producto a ${cat.name}`}
                  className="pressable flex h-10 shrink-0 items-center gap-1 rounded-full bg-brand px-3 text-sm font-bold text-on-brand"
                >
                  <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Producto</span>
                </button>
              </>
            )}
          </>
        )}
      </header>

      {onReorderProducts ? (
        <Reorder.Group axis="y" values={cat.products} onReorder={onReorderProducts} as="ul" className="divide-y divide-line">
          {cat.products.map((p) => (
            <SortableProduct key={p.id} p={p} repo={repo} mutate={mutate} onEdit={() => onEdit({ product: p, categoryId: cat.id })} onDrop={onDropProduct!} />
          ))}
        </Reorder.Group>
      ) : (
        <ul className="divide-y divide-line">
          {cat.products.map((p) => (
            <li key={p.id}>
              <ProductRow p={p} repo={repo} mutate={mutate} onEdit={() => onEdit({ product: p, categoryId: cat.id })} />
            </li>
          ))}
        </ul>
      )}
      {!cat.products.length && <p className="px-4 py-6 text-center text-sm text-muted">Sin productos todavía.</p>}
    </section>
  );
}

function SortableProduct({ p, onDrop, ...rest }: { p: MenuProduct; onDrop: () => void; repo: Repo; mutate: Mutate; onEdit: () => void }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={p} dragListener={false} dragControls={controls} onDragEnd={onDrop} as="li" className="relative bg-ink-2">
      <ProductRow p={p} handle={(e) => controls.start(e)} {...rest} />
    </Reorder.Item>
  );
}

function ProductRow({
  p,
  handle,
  repo,
  mutate,
  onEdit,
}: {
  p: MenuProduct;
  handle?: (e: React.PointerEvent) => void;
  repo: Repo;
  mutate: Mutate;
  onEdit: () => void;
}) {
  const [saving, setSaving] = useState(false);
  return (
    <div className={cn("flex items-center gap-3 px-3 py-2.5", !p.is_available && "opacity-60")}>
      {handle && (
        <button
          type="button"
          aria-label={`Mover ${p.name}`}
          onPointerDown={handle}
          className="grid h-12 w-8 shrink-0 cursor-grab touch-none place-items-center text-muted active:cursor-grabbing"
        >
          <GripVertical className="h-5 w-5" />
        </button>
      )}
      <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="relative h-14 w-14 shrink-0 rounded-xl" style={{ backgroundColor: p.bg_color }}>
          <span className="absolute inset-1">
            <ProductArt src={p.image_cutout_url} emoji={productEmoji(p.product_type)} alt="" sizes="56px" />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 font-bold">
            <span className="truncate">{p.name}</span>
            {p.is_featured && <Star className="h-3.5 w-3.5 shrink-0 fill-warning text-warning" aria-label="Destacado" />}
          </span>
          <span className="block text-sm tabular-nums text-muted">
            {formatPrice(p.price)}
            {p.options.length ? ` · ${new Set(p.options.map((o) => o.group_name)).size} grupo(s) de extras` : ""}
          </span>
        </span>
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={p.is_available}
        aria-label={p.is_available ? `Marcar ${p.name} como agotado` : `Marcar ${p.name} como disponible`}
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          await mutate(() => repo.setAvailable(p.id, !p.is_available), p.is_available ? `${p.name}: agotado` : `${p.name}: disponible`).catch(() => {});
          setSaving(false);
        }}
        className="flex shrink-0 flex-col items-center gap-1 px-1"
      >
        <Switch checked={p.is_available} />
        <span className={cn("text-[10px] font-bold uppercase", p.is_available ? "text-success" : "text-danger")}>{p.is_available ? "Hay" : "Agotado"}</span>
      </button>
    </div>
  );
}

function IconBtn({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-cream/5", danger ? "hover:text-danger" : "hover:text-cream")}
    >
      {children}
    </button>
  );
}
