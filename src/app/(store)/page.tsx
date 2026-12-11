import { BusinessCard } from "@/components/business/BusinessCard";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { BrandPhrase } from "@/components/ui/BrandPhrase";
import { BUSINESS_CATEGORIES } from "@/config/businesses.seed";
import { getBusinesses, getBusinessWithMenu, getZones } from "@/lib/data/catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [businesses, zones] = await Promise.all([getBusinesses(), getZones()]);
  const minFee = zones.length ? Math.min(...zones.map((z) => z.delivery_fee)) : 0;
  // Producto estrella de cada negocio (para la tarjeta)
  const menus = await Promise.all(businesses.map((b) => getBusinessWithMenu(b.slug)));
  const heroOf = (slug: string) =>
    menus.find((m) => m?.slug === slug)?.categories.flatMap((c) => c.products).find((p) => p.is_featured);
  const openCount = businesses.filter((b) => b.is_open).length;
  const categories = [...new Set(businesses.map((b) => b.category))];

  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-6xl px-4">
        <section className="py-8 md:py-14">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-terracotta">La Grita · Táchira</p>
          <h1 className="display max-w-3xl text-[44px] text-cream md:text-[84px]">
            <BrandPhrase phrase="Lo mejor del pueblo, de aquí a tu mesa" highlight="tu mesa" />
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted md:text-lg">
            Pide a los negocios de La Grita y recíbelo en tu puerta. Sin registrarte, en menos de un minuto.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream/5 px-4 py-2 text-sm font-semibold">
            <span className="h-2 w-2 rounded-full bg-success" /> {openCount} de {businesses.length} negocios abiertos ahora
          </p>
        </section>

        <nav aria-label="Categorías" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
          {categories.map((c) => {
            const cat = BUSINESS_CATEGORIES[c as keyof typeof BUSINESS_CATEGORIES];
            return (
              <span key={c} className="shrink-0 rounded-full border border-line px-4 py-2.5 text-sm font-semibold">
                {cat ? `${cat.emoji} ${cat.label}` : c}
              </span>
            );
          })}
        </nav>

        <section aria-labelledby="negocios" className="pb-12">
          <h2 id="negocios" className="mb-4 text-2xl font-extrabold">Negocios aliados</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} heroProduct={heroOf(b.slug)} minFee={minFee} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
