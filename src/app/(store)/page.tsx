import { BusinessCard } from "@/components/business/BusinessCard";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FloatingCartButton } from "@/components/cart/CartButton";
import { HeroTopBar } from "@/components/hero/HeroTopBar";
import { ProductHero } from "@/components/hero/ProductHero";
import { heroProducts, showcaseSlides } from "@/components/hero/slides";
import { BrandPhrase } from "@/components/ui/BrandPhrase";
import { BUSINESS_CATEGORIES } from "@/config/businesses.seed";
import { getBusinesses, getBusinessWithMenu, getZones } from "@/lib/data/catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [businesses, zones] = await Promise.all([getBusinesses(), getZones()]);
  const minFee = zones.length ? Math.min(...zones.map((z) => z.delivery_fee)) : 0;
  // Producto estrella de cada negocio (para la tarjeta)
  const menus = await Promise.all(businesses.map((b) => getBusinessWithMenu(b.slug)));
  const heroOf = (slug: string) => {
    const m = menus.find((x) => x?.slug === slug);
    return m ? heroProducts(m)[0]?.product : undefined;
  };
  const openCount = businesses.filter((b) => b.is_open).length;
  const categories = [...new Set(businesses.map((b) => b.category))];
  // Hero: primero los abiertos
  const slides = showcaseSlides(
    menus.filter((m): m is NonNullable<typeof m> => m !== null).sort((a, b) => Number(b.is_open) - Number(a.is_open)),
    minFee,
  );

  return (
    <>
      <ProductHero
        slides={slides}
        autoplayMs={4000}
        header={
          <HeroTopBar
            title="De Aquí a Tu Mesa"
            subtitle="Delivery en La Grita"
            links={[
              { href: "#negocios", label: "Negocios" },
              { href: "/login", label: "Soy aliado" },
            ]}
          />
        }
      />
      <main className="mx-auto max-w-6xl px-4">
        <section className="py-10 md:py-16">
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

        <section aria-labelledby="negocios" id="negocios" className="scroll-mt-6 pb-12">
          <h2 className="mb-4 text-2xl font-extrabold">Negocios aliados</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} heroProduct={heroOf(b.slug)} minFee={minFee} />
            ))}
          </div>
        </section>
      </main>
      <CartDrawer />
      <FloatingCartButton />
    </>
  );
}
