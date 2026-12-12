/**
 * Convierte el seed (src/config/businesses.seed.ts) en las mismas estructuras que
 * devuelve la base de datos, con ids determinísticos idénticos a supabase/seed.sql.
 * Se usa en modo demo (sin Supabase) y por el generador de seed.sql.
 */
import { SEED_BUSINESSES, SEED_ZONES, type SeedBusiness } from "@/config/businesses.seed";
import { ingredient } from "@/config/ingredients";
import { INGREDIENT_IMAGES, PRODUCT_IMAGES } from "@/config/images.generated";
import type { BusinessWithMenu, Zone } from "@/types/domain";
import { productImagePrompt } from "../imagePrompt";
import { slugify, stableUuid } from "../utils";

export const businessId = (slug: string) => stableUuid(`business:${slug}`);
export const categoryId = (slug: string, name: string) => stableUuid(`category:${slug}:${name}`);
export const productId = (slug: string, productSlug: string) => stableUuid(`product:${slug}:${productSlug}`);
export const optionId = (slug: string, productSlug: string, group: string, name: string) =>
  stableUuid(`option:${slug}:${productSlug}:${group}:${name}`);
export const zoneId = (name: string) => stableUuid(`zone:${name}`);

export function seedBusinessToDomain(b: SeedBusiness, index: number): BusinessWithMenu {
  const id = businessId(b.slug);
  const seen = new Set<string>();
  return {
    id,
    slug: b.slug,
    name: b.name,
    tagline: b.tagline,
    brand_phrase: b.brandPhrase,
    brand_highlight: b.brandHighlight,
    category: b.category,
    description: b.description,
    logo_url: b.logo ?? null,
    cover_url: null,
    theme: b.theme,
    phone: b.phone,
    whatsapp: b.whatsapp,
    address: b.address,
    is_open: b.isOpen,
    is_active: true,
    opening_hours: b.openingHours,
    avg_prep_minutes: b.avgPrepMinutes,
    min_order: b.minOrder,
    payment_info: b.paymentInfo,
    accepted_payment_methods: b.acceptedPaymentMethods,
    rating: 0,
    rating_count: 0,
    sort_order: index,
    categories: b.categories.map((c, ci) => ({
      id: categoryId(b.slug, c.name),
      business_id: id,
      name: c.name,
      sort_order: ci,
      products: c.products.map((p, pi) => {
        const pslug = slugify(p.name);
        if (seen.has(pslug)) throw new Error(`Producto duplicado en ${b.slug}: "${p.name}" (${pslug})`);
        seen.add(pslug);
        const cutout = PRODUCT_IMAGES[`${b.slug}/${pslug}`] ?? null;
        return {
          id: productId(b.slug, pslug),
          business_id: id,
          category_id: categoryId(b.slug, c.name),
          name: p.name,
          slug: pslug,
          description: p.description,
          product_type: p.productType,
          price: p.price,
          image_url: cutout,
          image_cutout_url: cutout,
          floating_elements: p.floating.map((key) => ({
            key,
            label: ingredient(key).label,
            image_url: INGREDIENT_IMAGES[key] ?? null,
          })),
          bg_color: p.bgColor,
          is_featured: Boolean(p.featured),
          is_available: p.available ?? true,
          sort_order: ci * 100 + pi,
          image_prompt: productImagePrompt({
            name: p.name,
            description: p.description,
            productType: p.productType,
            bgColor: p.bgColor,
          }),
          image_status: cutout ? ("uploaded" as const) : ("prompt_ready" as const),
          options: (p.options ?? []).map((o, oi) => ({
            id: optionId(b.slug, pslug, o.group, o.name),
            product_id: productId(b.slug, pslug),
            group_name: o.group,
            name: o.name,
            extra_price: o.extraPrice ?? 0,
            is_required: Boolean(o.required),
            max_select: o.maxSelect ?? 1,
            sort_order: oi,
          })),
        };
      }),
    })),
  };
}

export function demoBusinesses(): BusinessWithMenu[] {
  return SEED_BUSINESSES.map(seedBusinessToDomain);
}

export function demoZones(): Zone[] {
  return SEED_ZONES.map((z, i) => ({
    id: zoneId(z.name),
    name: z.name,
    delivery_fee: z.deliveryFee,
    eta_minutes: z.etaMinutes,
    is_active: true,
    sort_order: i,
  }));
}
