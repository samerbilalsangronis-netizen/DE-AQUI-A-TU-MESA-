"use client";
import { motion } from "framer-motion";
import { Clock, MapPin, Phone, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FloatingCartButton } from "@/components/cart/CartButton";
import { HeroTopBar } from "@/components/hero/HeroTopBar";
import { ProductArt } from "@/components/hero/ProductArt";
import { ProductHero, type HeroSlide } from "@/components/hero/ProductHero";
import { productSlides } from "@/components/hero/slides";
import { ProductSheet, type ProductSelection } from "@/components/product/ProductSheet";
import { themeStyle } from "@/components/theme/BusinessTheme";
import { BrandPhrase } from "@/components/ui/BrandPhrase";
import { Sheet } from "@/components/ui/Sheet";
import { productEmoji } from "@/config/productVisuals";
import { formatPrice, toWhatsAppNumber } from "@/lib/format";
import { fadeUp, stagger } from "@/lib/motion";
import { useDemoBusiness } from "@/hooks/useDemoBusiness";
import { useCart } from "@/stores/cart";
import type { BusinessWithMenu, Product, ProductOption } from "@/types/domain";

type FullProduct = Product & { options: ProductOption[] };

/** Perfil de negocio: hero de producto + menú por categorías + carrito. */
export function BusinessExperience({ business: initialBusiness, minFee }: { business: BusinessWithMenu; minFee?: number }) {
  const business = useDemoBusiness(initialBusiness);
  const slides = useMemo(() => productSlides(business, minFee), [business, minFee]);
  const products = useMemo(() => business.categories.flatMap((c) => c.products), [business]);
  const [sheetProduct, setSheetProduct] = useState<FullProduct | null>(null);
  const [pending, setPending] = useState<{ product: FullProduct; sel: ProductSelection } | null>(null);
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);
  const cartBusiness = useCart((s) => s.business);

  const commit = useCallback(
    (product: FullProduct, sel: ProductSelection, replace = false) => {
      const result = add(
        { id: business.id, slug: business.slug, name: business.name },
        {
          productId: product.id,
          name: product.name,
          basePrice: product.price,
          options: sel.options.map((o) => ({ id: o.id, group: o.group_name, name: o.name, extraPrice: o.extra_price })),
          quantity: sel.quantity,
          notes: sel.notes.trim() || undefined,
          color: product.bg_color,
          imageUrl: product.image_cutout_url,
          emoji: productEmoji(product.product_type),
        },
        { replace },
      );
      if (result === "conflict") {
        setPending({ product, sel });
        return;
      }
      setSheetProduct(null);
      navigator.vibrate?.(10);
      if (window.matchMedia("(min-width: 768px)").matches) openCart();
    },
    [add, business, openCart],
  );

  const request = useCallback(
    (product: FullProduct) => {
      if (!business.is_open || !product.is_available) return;
      if (product.options.length > 0) setSheetProduct(product);
      else commit(product, { options: [], quantity: 1, notes: "" });
    },
    [business.is_open, commit],
  );

  const onCta = useCallback(
    (slide: HeroSlide) => {
      const p = products.find((x) => x.id === slide.id);
      if (p) request(p);
    },
    [products, request],
  );

  // Desde el buscador: /<negocio>?p=<producto> abre ese producto
  useEffect(() => {
    // (en la vista previa estática los parámetros viajan en el hash)
    const slug =
      new URLSearchParams(window.location.search).get("p") ?? new URLSearchParams(window.location.hash.split("?")[1]).get("p");
    const p = slug ? products.find((x) => x.slug === slug) : null;
    if (!p) return;
    const el = document.getElementById(`prod-${p.slug}`);
    el?.scrollIntoView({ block: "center" });
    if (p.is_available && business.is_open) setSheetProduct(p);
  }, [products, business.is_open]);

  const heroSlides = business.is_open ? slides : slides.map((s) => ({ ...s, ctaLabel: "Cerrado ahora", available: false }));

  return (
    <div style={themeStyle(business.theme)} className="min-h-dvh bg-brand-bg text-brand-text">
      <ProductHero
        slides={heroSlides}
        autoplayMs={6000}
        onCta={onCta}
        header={
          <HeroTopBar
            title={business.name}
            subtitle={business.tagline ?? undefined}
            logo={business.theme.wordmark}
            logoMono={business.theme.wordmark_mono}
            backHref="/"
            links={[
              { href: "#menu", label: "Menú" },
              { href: "#info", label: "Dónde estamos" },
            ]}
          />
        }
      />

      {!business.is_open && (
        <p className="bg-danger/90 px-4 py-3 text-center text-sm font-bold text-white">
          {business.name} está cerrado ahora. Puedes ver el menú y pedir cuando abra.
        </p>
      )}

      <section id="menu" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-10">
        <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-brand">Menú completo</p>
        <h2 className="display mt-2 text-[40px] md:text-6xl">
          <BrandPhrase phrase={business.brand_phrase ?? business.name} highlight={business.brand_highlight} />
        </h2>
      </section>

      {/* Tabs pegajosas de categorías */}
      <nav className="glass sticky top-0 z-30 mt-6 border-b border-white/5">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3">
          {business.categories.map((c) => (
            <a key={c.id} href={`#cat-${c.id}`} className="pressable shrink-0 rounded-full bg-white/[0.06] px-4 py-2.5 text-sm font-bold">
              {c.name}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        {business.categories.map((cat) => (
          <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-20 pt-10">
            <h3 className="display mb-5 text-3xl md:text-4xl">{cat.name}</h3>
            <motion.ul
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              variants={stagger(0.05)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
            >
              {cat.products.map((p) => (
                <motion.li key={p.id} id={`prod-${p.slug}`} variants={fadeUp} className="scroll-mt-24">
                  <button
                    type="button"
                    onClick={() => request(p)}
                    disabled={!p.is_available}
                    className="pressable group flex w-full items-center gap-4 rounded-[22px] bg-white/[0.04] p-3 text-left transition-colors hover:bg-white/[0.07] disabled:opacity-50"
                  >
                    <span className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-[18px]" style={{ backgroundColor: p.bg_color }}>
                      <span className="absolute inset-2 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110">
                        <ProductArt src={p.image_cutout_url} emoji={productEmoji(p.product_type)} alt={p.name} sizes="96px" />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold">{p.name}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm opacity-70">{p.description}</span>
                      <span className="mt-2 flex items-center justify-between">
                        <span className="font-extrabold text-brand">{p.is_available ? formatPrice(p.price) : "Agotado"}</span>
                        {p.is_available && business.is_open && (
                          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-on-brand">
                            <Plus className="h-5 w-5" strokeWidth={3} />
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          </section>
        ))}

        <section id="info" className="mt-14 grid scroll-mt-20 gap-3 rounded-[var(--radius-card)] bg-white/[0.04] p-5 text-sm md:grid-cols-3">
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" /> {business.address}</p>
          <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand" /> Preparación ~{business.avg_prep_minutes} min</p>
          {business.whatsapp && (
            <a href={`https://wa.me/${toWhatsAppNumber(business.whatsapp)}`} className="flex items-center gap-2 font-bold underline-offset-4 hover:underline">
              <Phone className="h-4 w-4 text-brand" /> Escríbenos por WhatsApp
            </a>
          )}
        </section>
      </div>

      <ProductSheet product={sheetProduct} open={!!sheetProduct} onClose={() => setSheetProduct(null)} onConfirm={(sel) => sheetProduct && commit(sheetProduct, sel)} />

      <Sheet open={!!pending} onClose={() => setPending(null)} title="¿Empezar otro pedido?">
        <p className="text-muted">
          Tu pedido actual es de <b className="text-cream">{cartBusiness?.name}</b>. Cada pedido es de un solo negocio.
          Si agregas este producto se vaciará el pedido anterior.
        </p>
        <div className="mt-6 grid gap-3 pb-4">
          <button
            type="button"
            className="pressable h-14 rounded-full bg-terracotta font-extrabold text-ink"
            onClick={() => {
              if (pending) commit(pending.product, pending.sel, true);
              setPending(null);
            }}
          >
            Vaciar y agregar
          </button>
          <button type="button" className="pressable h-14 rounded-full bg-cream/5 font-bold" onClick={() => setPending(null)}>
            Mantener mi pedido
          </button>
        </div>
      </Sheet>

      <CartDrawer />
      <FloatingCartButton />
    </div>
  );
}
