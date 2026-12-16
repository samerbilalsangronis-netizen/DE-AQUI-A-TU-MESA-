import { BUSINESS_CATEGORIES, type BusinessCategory } from "@/config/businesses.seed";
import { ingredient } from "@/config/ingredients";
import { emojiSrc, productEmoji } from "@/config/productVisuals";
import { formatPrice } from "@/lib/format";
import { contrastRatio, readableOn } from "@/lib/colors";
import type { BusinessWithMenu, Product, ProductOption } from "@/types/domain";
import type { HeroSlide } from "./ProductHero";

/** Tiempo estimado de entrega (preparación + camino), igual que en la tarjeta del negocio */
export function deliveryWindow(b: Pick<BusinessWithMenu, "avg_prep_minutes">): string {
  return `${b.avg_prep_minutes + 10}–${b.avg_prep_minutes + 25} min`;
}

function facts(b: BusinessWithMenu, minFee?: number): NonNullable<HeroSlide["facts"]> {
  return [
    { icon: "clock", label: deliveryWindow(b) },
    ...(minFee != null ? [{ icon: "delivery" as const, label: `Envío desde ${formatPrice(minFee)}` }] : []),
    ...(b.rating_count > 0 ? [{ icon: "star" as const, label: `${b.rating.toFixed(1)} (${b.rating_count})` }] : []),
  ];
}

const productThumb = (p: Product) => p.image_cutout_url ?? emojiSrc(productEmoji(p.product_type));

type FullProduct = Product & { options: ProductOption[] };

/** Color del botón: el acento del negocio si se lee bien sobre el fondo, si no, contraste automático. */
export function ctaColor(bg: string, candidates: string[]): string {
  return candidates.find((c) => contrastRatio(c, bg) >= 2.4) ?? readableOn(bg);
}

/** Productos del hero: los destacados, o los primeros 5 si hay menos de 2. */
export function heroProducts(b: BusinessWithMenu): { product: FullProduct; category: string }[] {
  const all = b.categories.flatMap((c) => c.products.map((product) => ({ product, category: c.name })));
  // Los destacados, del más "top" (más caro) al más sencillo: el hero abre con el plato estrella
  const featured = all.filter((x) => x.product.is_featured).sort((a, b) => b.product.price - a.product.price);
  const list = featured.length >= 2 ? featured : all;
  // Si el negocio fijó su producto estrella, ese abre siempre
  const star = b.theme.hero_product;
  const i = star ? list.findIndex((x) => x.product.name === star) : -1;
  if (i > 0) list.unshift(...list.splice(i, 1));
  return list.slice(0, 8);
}

/** Fondo del slide: color del producto, o negro con brasas (el color del producto pasa a ser el fuego). */
function surface(b: BusinessWithMenu, p: Product): Pick<HeroSlide, "bg" | "accent" | "effect" | "glow"> {
  if (b.theme.hero_effect === "embers") {
    const bg = b.theme.background;
    return { bg, effect: "embers", glow: p.bg_color, accent: ctaColor(bg, [b.theme.primary, b.theme.accent]) };
  }
  return { bg: p.bg_color, accent: ctaColor(p.bg_color, [b.theme.accent, b.theme.primary, b.theme.secondary]) };
}

/** Logo horizontal que se lee sobre ese fondo. */
export function wordmarkFor(b: BusinessWithMenu, bg: string): string | null {
  const lightBg = readableOn(bg) === "#0F0D0B";
  return (lightBg ? b.theme.wordmark_on_light : b.theme.wordmark) ?? b.theme.wordmark ?? null;
}

export function productSlides(b: BusinessWithMenu, minFee?: number): HeroSlide[] {
  const list = heroProducts(b);
  return list.map(({ product: p, category }, i) => {
    const extras = p.options.filter((o) => o.extra_price > 0).map((o) => o.name);
    return {
      id: p.id,
      eyebrow: `${category} · ${String(i + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`,
      title: p.name,
      subtitle: null,
      description: p.description,
      price: p.price,
      ...surface(b, p),
      watermark: p.name.replace(/^(la|el|los|las)\s+/i, ""),
      emoji: productEmoji(p.product_type),
      imageUrl: p.image_cutout_url,
      floating: p.floating_elements,
      details: p.floating_elements.length
        ? {
            heading: "Lleva",
            items: p.floating_elements.map((f) => ({ label: f.label, image: f.image_url || emojiSrc(ingredient(f.key).emoji) })),
          }
        : undefined,
      facts: facts(b, minFee),
      chips: extras.slice(0, 4),
      ctaLabel: "Añadir al pedido",
      available: p.is_available,
    };
  });
}

/** Hero del inicio: lo más vendido de cada negocio, con su frase de marca. */
export function showcaseSlides(businesses: BusinessWithMenu[], minFee?: number): HeroSlide[] {
  return businesses
    .map((b) => {
      const [top, ...rest] = heroProducts(b);
      if (!top) return null;
      const p = top.product;
      const cat = BUSINESS_CATEGORIES[b.category as BusinessCategory];
      return {
        id: `${b.id}-${p.id}`,
        badge: b.is_open ? "● Abierto" : "Cerrado",
        eyebrow: `${b.name} · ${cat?.label ?? b.category}`,
        title: p.name,
        subtitle: b.brand_phrase,
        highlight: b.brand_highlight,
        description: p.description,
        price: p.price,
        ...surface(b, p),
        logo: wordmarkFor(b, surface(b, p).bg),
        thumb: {
          src: b.logo_url,
          letter: b.name.replace(/^(la|el|los|las)\s+/i, "").charAt(0).toUpperCase(),
          color: readableOn(b.theme.background) === "#0F0D0B" ? b.theme.primary : b.theme.text,
          bg: b.theme.background,
        },
        watermark: b.name,
        emoji: productEmoji(p.product_type),
        imageUrl: p.image_cutout_url,
        floating: p.floating_elements,
        details: rest.length
          ? { heading: "Lo más pedido", items: rest.slice(0, 5).map((r) => ({ label: r.product.name, image: productThumb(r.product) })) }
          : undefined,
        facts: facts(b, minFee),
        ctaLabel: `Pedir en ${b.name}`,
        href: `/${b.slug}`,
      } satisfies HeroSlide;
    })
    .filter((s): s is NonNullable<typeof s> => s !== null);
}
