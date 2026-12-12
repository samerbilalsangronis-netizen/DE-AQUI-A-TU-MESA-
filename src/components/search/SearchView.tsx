"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { formatPrice } from "@/lib/format";
import { runSearch, type SearchIndex } from "@/lib/search/match";
import { cn } from "@/lib/utils";

const SUGGESTIONS = ["Hamburguesa", "Pizza", "Perro caliente", "Shawarma", "Postre", "Papas"];
const ease = [0.22, 1, 0.36, 1] as const;

/** Buscador global: negocios y productos de toda La Grita, con resultados animados. */
export function SearchView({ index, initialQuery = "" }: { index: SearchIndex; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string | null>(null);
  const deferred = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const { businesses, products } = useMemo(() => runSearch(index, deferred, category), [index, deferred, category]);
  const hasQuery = deferred.trim().length > 0;

  // La búsqueda queda en la URL (se puede compartir y sobrevive al "atrás")
  useEffect(() => {
    const url = new URL(window.location.href);
    if (deferred.trim()) url.searchParams.set("q", deferred.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [deferred]);

  return (
    <div className="min-h-dvh">
      <div className="glass pt-safe sticky top-0 z-30 border-b border-line">
        <div className="mx-auto max-w-3xl px-4 pb-3 pt-4">
          <h1 className="sr-only">Buscar</h1>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Buscar comida o negocio"
              placeholder="¿Qué se te antoja?"
              className="h-14 w-full rounded-full border border-line bg-ink-2 pl-12 pr-12 text-base text-cream outline-none transition-colors placeholder:text-muted/80 focus:border-terracotta [&::-webkit-search-cancel-button]:hidden"
            />
            <AnimatePresence>
              {query && (
                <motion.button
                  type="button"
                  aria-label="Borrar búsqueda"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-cream"
                >
                  <X className="h-5 w-5" />
                </motion.button>
              )}
            </AnimatePresence>
          </label>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-0.5">
            {index.categories.map((c) => {
              const on = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCategory(on ? null : c.key)}
                  className={cn(
                    "pressable relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors",
                    on ? "text-ink" : "bg-cream/5 text-cream",
                  )}
                >
                  {on && <motion.span layoutId="search-cat" className="absolute inset-0 rounded-full bg-terracotta" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                  <span className="relative">
                    {c.emoji} {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 pb-10 pt-5">
        {!hasQuery && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <p className="mb-2 text-sm font-semibold text-muted">Lo que más buscan</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => setQuery(s)} className="pressable rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream/5">
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {businesses.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">
              {hasQuery || category ? "Negocios" : "Todos los negocios"}
            </h2>
            <motion.ul layout className="grid gap-2 sm:grid-cols-2">
              <AnimatePresence initial={false} mode="popLayout">
                {businesses.map((b, i) => (
                  <motion.li
                    key={b.slug}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.3, delay: Math.min(i, 8) * 0.03, ease } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                  >
                    <Link href={`/${b.slug}`} className="pressable flex items-center gap-3 rounded-2xl bg-ink-2 p-3 transition-colors hover:bg-cream/5">
                      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl" style={{ backgroundColor: b.color }}>
                        {b.icon ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={b.icon} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-lg font-extrabold text-ink">{b.name[0]}</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-extrabold">{b.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {b.categoryLabel}
                          {b.tagline ? ` · ${b.tagline}` : ""}
                        </span>
                      </span>
                      <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold", b.isOpen ? "bg-success/15 text-success" : "bg-cream/5 text-muted")}>
                        {b.isOpen ? "Abierto" : "Cerrado"}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </section>
        )}

        {hasQuery && products.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">Productos</h2>
            <motion.ul layout className="grid gap-2 sm:grid-cols-2">
              <AnimatePresence initial={false} mode="popLayout">
                {products.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.32, delay: Math.min(i, 10) * 0.03, ease } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                  >
                    <Link
                      href={`/${p.businessSlug}?p=${encodeURIComponent(p.slug)}`}
                      className={cn("pressable flex items-center gap-3 rounded-2xl bg-ink-2 p-3 transition-colors hover:bg-cream/5", !p.available && "opacity-55")}
                    >
                      <span className="relative h-16 w-16 shrink-0 rounded-xl" style={{ backgroundColor: p.color }}>
                        <span className="absolute inset-1.5">
                          <ProductArt src={p.image} emoji={p.emoji} alt="" sizes="64px" />
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-extrabold">{p.name}</span>
                        <span className="block truncate text-xs text-muted">{p.businessName}</span>
                        <span className="mt-1 block text-sm font-extrabold text-terracotta">{p.available ? formatPrice(p.price) : "Agotado"}</span>
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </section>
        )}

        {hasQuery && businesses.length === 0 && products.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="py-16 text-center">
            <p className="text-4xl">🤔</p>
            <p className="mt-3 text-lg font-extrabold">No encontramos “{deferred.trim()}”</p>
            <p className="mt-1 text-sm text-muted">Prueba con otra palabra, por ejemplo “pizza” o “perro”.</p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
