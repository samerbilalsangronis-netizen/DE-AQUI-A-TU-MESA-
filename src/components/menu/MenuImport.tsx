"use client";
import { ClipboardPaste, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { productEmoji } from "@/config/productVisuals";
import { parseDbError } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import type { MenuRepo } from "@/lib/menu/repo";
import { parseMenuText } from "@/lib/menu/parseText";
import { normalize } from "@/lib/search/match";
import { COLORS } from "./ProductEditor";

const EXAMPLE = `HAMBURGUESAS
Clásica - carne, queso, lechuga y tomate 12.000
Doble: dos carnes y tocineta 18.000

BEBIDAS
Refresco 1.5L 7.000`;

/** "Pegar menú": crea categorías y productos desde texto. No duplica lo que ya existe. */
export function MenuImport({ repo, onDone }: { repo: MenuRepo; onDone: (msg: string) => Promise<void> | void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const parsed = useMemo(() => parseMenuText(text), [text]);
  const count = parsed.reduce((s, c) => s + c.products.length, 0);

  const run = async () => {
    setError(null);
    try {
      setBusy("Creando categorías…");
      let cats = await repo.load();
      const catId = (name: string) => cats.find((c) => c.id && normalize(c.name) === normalize(name))?.id;
      for (const c of parsed) if (!catId(c.name)) await repo.saveCategory({ name: c.name });
      cats = await repo.load();
      const existing = new Set(cats.flatMap((c) => c.products.map((p) => normalize(p.name))));
      let made = 0;
      let skipped = 0;
      let color = cats.reduce((s, c) => s + c.products.length, 0);
      for (const c of parsed) {
        const category_id = catId(c.name) ?? null;
        for (const p of c.products) {
          if (existing.has(normalize(p.name))) {
            skipped++;
            continue;
          }
          setBusy(`Creando ${made + 1} de ${count}…`);
          await repo.saveProduct({
            name: p.name,
            description: p.description || null,
            price: p.price,
            category_id,
            product_type: p.product_type,
            bg_color: COLORS[color++ % (COLORS.length - 2)],
            is_featured: false,
            is_available: true,
            image_cutout_url: null,
            options: [],
          });
          existing.add(normalize(p.name));
          made++;
        }
      }
      await onDone(`${made} productos creados${skipped ? ` · ${skipped} ya existían` : ""}`);
      setText("");
      setOpen(false);
    } catch (e) {
      setError(parseDbError(e).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="pressable flex h-12 items-center gap-2 rounded-full bg-cream/5 px-4 font-bold">
        <ClipboardPaste className="h-4 w-4" /> Pegar menú
      </button>
      <Sheet
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="Pegar menú en texto"
        footer={
          <div className="space-y-2">
            {error && <p className="rounded-2xl bg-danger/15 px-4 py-2.5 text-sm font-semibold text-danger">{error}</p>}
            <button
              type="button"
              disabled={!count || !!busy}
              onClick={run}
              className="pressable flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand text-base font-extrabold text-on-brand disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> {busy}
                </>
              ) : count ? (
                `Crear ${count} productos`
              ) : (
                "Pega el menú arriba"
              )}
            </button>
          </div>
        }
      >
        <div className="space-y-4 pb-4">
          <p className="text-sm text-muted">
            Una línea por producto con su precio al final. Los títulos sin precio (en MAYÚSCULAS o con “:”) son categorías. Lo que ya existe con el
            mismo nombre no se duplica. Después puedes ajustar cada producto y sus extras.
          </p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder={EXAMPLE}
            className="w-full rounded-2xl border border-line bg-ink px-4 py-3 font-mono text-sm text-cream outline-none focus:border-brand"
          />
          {parsed.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-bold">Vista previa · {count} productos</p>
              {parsed.map((c, i) => (
                <div key={i} className="rounded-2xl bg-ink p-3">
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-brand">{c.name}</p>
                  <ul className="space-y-1.5">
                    {c.products.map((p, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <span aria-hidden>{productEmoji(p.product_type)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="font-bold">{p.name}</span>
                          {p.description && <span className="block text-xs text-muted">{p.description}</span>}
                        </span>
                        <span className="tabular-nums font-bold">{formatPrice(p.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </Sheet>
    </>
  );
}
