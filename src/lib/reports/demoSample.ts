import "server-only";
import { getBusinessWithMenu, getZones } from "@/lib/data/catalog";

/** Solo demo: productos y zonas para generar pedidos de ejemplo */
export async function demoSampleFor(slug: string) {
  const [b, zones] = await Promise.all([getBusinessWithMenu(slug), getZones()]);
  if (!b) return undefined;
  return {
    business: {
      id: b.id,
      name: b.name,
      slug: b.slug,
      phone: b.phone,
      whatsapp: b.whatsapp,
      logo_url: b.logo_url,
      theme: b.theme,
      products: b.categories.flatMap((c) => c.products).filter((p) => p.price > 0).map((p) => ({ name: p.name, price: p.price })),
    },
    zones: zones.map((z) => ({ name: z.name, delivery_fee: z.delivery_fee, eta_minutes: z.eta_minutes })),
  };
}


/** Solo demo (admin): todos los negocios */
export async function demoSampleAll(slugs: string[]) {
  const all = await Promise.all(slugs.map(demoSampleFor));
  const ok = all.filter((x): x is NonNullable<typeof x> => !!x);
  return { businesses: ok.map((x) => x.business), zones: ok[0]?.zones ?? [] };
}
