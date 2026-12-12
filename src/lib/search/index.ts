import { productEmoji } from "@/config/productVisuals";
import { BUSINESS_CATEGORIES, type BusinessCategory } from "@/config/businesses.seed";
import type { BusinessWithMenu } from "@/types/domain";
import { normalize, type SearchBusiness, type SearchIndex, type SearchProduct } from "./match";

/** Índice liviano (se arma en el servidor y viaja una vez al teléfono) */
export function buildSearchIndex(list: BusinessWithMenu[]): SearchIndex {
  const businesses: SearchBusiness[] = [];
  const products: SearchProduct[] = [];
  const cats = new Set<string>();
  for (const b of list) {
    const cat = BUSINESS_CATEGORIES[b.category as BusinessCategory];
    cats.add(b.category);
    businesses.push({
      slug: b.slug,
      name: b.name,
      tagline: b.tagline,
      category: b.category,
      categoryLabel: cat?.label ?? b.category,
      color: b.theme.primary,
      isOpen: b.is_open,
      icon: b.logo_url,
      text: normalize([b.name, b.tagline, b.description, cat?.label].filter(Boolean).join(" ")),
    });
    for (const c of b.categories) {
      for (const p of c.products) {
        products.push({
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          price: p.price,
          image: p.image_cutout_url,
          emoji: productEmoji(p.product_type),
          color: p.bg_color,
          available: p.is_available,
          businessSlug: b.slug,
          businessName: b.name,
          text: normalize([p.name, p.description, c.name, p.product_type, b.name].filter(Boolean).join(" ")),
        });
      }
    }
  }
  const categories = [...cats].map((key) => {
    const c = BUSINESS_CATEGORIES[key as BusinessCategory];
    return { key, label: c?.label ?? key, emoji: c?.emoji ?? "🍽️" };
  });
  return { businesses, products, categories };
}

