"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { revalidateBusinessStore } from "@/app/admin/actions";
import { ImagePicker } from "@/components/images/ImagePicker";
import { MenuEditor } from "@/components/menu/MenuEditor";
import { MenuImport } from "@/components/menu/MenuImport";
import { Pills } from "@/components/reports/Kpi";
import { productEmoji } from "@/config/productVisuals";
import { countImages, photoState, STATE_LABEL, type PhotoState } from "@/lib/images/status";
import { createMenuRepo, type MenuCategory, type MenuProduct } from "@/lib/menu/repo";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type Filter = "all" | PhotoState;

/** Fotos de un negocio (cuadrícula para trabajar producto por producto) y su menú completo. */
export function BusinessImages({
  business,
  initial,
}: {
  business: { id: string; slug: string; name: string };
  initial: MenuCategory[];
}) {
  const [tab, setTab] = useState<"fotos" | "menu">("fotos");
  const [filter, setFilter] = useState<Filter>("all");
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const repo = useMemo(() => createMenuRepo(business.id, initial), [business.id, initial]);
  const qc = useQueryClient();
  const key = useMemo(() => ["menu", business.id], [business.id]);
  const { data: cats = initial, isFetching } = useQuery({ queryKey: key, queryFn: () => repo.load(), staleTime: 0 });
  const products = cats.flatMap((c) => c.products.map((p) => ({ ...p, category: c.name })));
  const counts = countImages(products);
  const shown = filter === "all" ? products : products.filter((p) => photoState(p) === filter);
  const refresh = () => revalidateBusinessStore(business.slug).catch(() => {});

  const flash = (text: string, error = false) => {
    setToast({ text, error });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 2600);
  };
  const run = async (fn: () => Promise<void>, ok?: string) => {
    try {
      await fn();
      if (ok) flash(ok);
      refresh();
    } catch (e) {
      flash(e instanceof Error ? e.message.replace(/^DAM_[A-Z_]+:\s*/, "") : "Error", true);
      throw e;
    } finally {
      await qc.invalidateQueries({ queryKey: key });
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h1 className="display text-4xl md:text-5xl">{business.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {counts.withPhoto} de {counts.total} con foto
            {isFetching && <Loader2 className="ml-2 inline h-3.5 w-3.5 animate-spin" />}
          </p>
        </div>
        <a href={`/${business.slug}`} target="_blank" rel="noreferrer" className="pressable flex h-12 items-center gap-2 rounded-full bg-cream/5 px-4 text-sm font-bold">
          <ExternalLink className="h-4 w-4" /> Ver tienda
        </a>
      </div>

      <Pills
        value={tab}
        onChange={setTab}
        options={[
          { value: "fotos", label: "Fotos" },
          { value: "menu", label: "Menú completo" },
        ]}
      />

      {tab === "menu" ? (
        <MenuEditor businessId={business.id} initial={initial} onSaved={refresh} embedded />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] bg-ink-2 p-4">
            <p className="mr-auto max-w-xl text-sm text-muted">
              Toca el cuadro de un producto para subir su foto. Si viene sin fondo o con fondo liso (azul o blanco), el fondo se quita solo y se
              comprime.
            </p>
            <MenuImport repo={repo} onDone={(msg) => run(async () => {}, msg)} />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", `Todos (${counts.total})`],
                ["pending", `Sin foto (${counts.pending})`],
                ["photo", `Con foto (${counts.withPhoto})`],
              ] as [Filter, string][]
            ).map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => setFilter(v)}
                className={cn("pressable h-10 rounded-full px-4 text-sm font-bold", filter === v ? "bg-cream text-ink" : "bg-cream/5 text-muted")}
              >
                {l}
              </button>
            ))}
          </div>

          {!products.length ? (
            <div className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center">
              <p className="font-bold">Este negocio aún no tiene productos</p>
              <p className="mt-1 text-sm text-muted">Toca “Pegar menú” y pega el menú como texto.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((p) => (
                <ProductPhotoCard
                  key={p.id}
                  product={p}
                  category={p.category}
                  onUpload={(f) => repo.uploadImage(f)}
                  onImage={(url) => run(() => repo.setImage(p.id, url), url ? `Foto de ${p.name} guardada` : "Foto quitada")}
                />
              ))}
            </div>
          )}
        </>
      )}

      {toast && (
        <p
          role="status"
          className={cn(
            "fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl px-4 py-3 text-center text-sm font-bold shadow-lg md:bottom-8",
            toast.error ? "bg-danger text-white" : "bg-cream text-ink",
          )}
        >
          {toast.text}
        </p>
      )}
    </div>
  );
}

function ProductPhotoCard({
  product: p,
  category,
  onUpload,
  onImage,
}: {
  product: MenuProduct;
  category: string;
  onUpload: (f: File) => Promise<string>;
  onImage: (url: string | null) => Promise<void>;
}) {
  const state = photoState(p);
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-ink-2 p-3">
      <ImagePicker image={p.image_cutout_url} color={p.bg_color} emoji={productEmoji(p.product_type)} onUpload={onUpload} onChange={onImage} compact />
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold">{p.name}</p>
        <p className="truncate text-xs text-muted">
          {category} · {formatPrice(p.price)}
        </p>
        <span
          className={cn(
            "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
            state === "photo" ? "bg-success/15 text-success" : "bg-cream/10 text-muted",
          )}
        >
          {STATE_LABEL[state]}
        </span>
      </div>
    </div>
  );
}
