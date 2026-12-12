import { useEffect, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { BusinessCard } from "@/components/business/BusinessCard";
import { BusinessExperience } from "@/components/business/BusinessExperience";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FloatingCartButton } from "@/components/cart/CartButton";
import { HeroTopBar } from "@/components/hero/HeroTopBar";
import { ProductHero } from "@/components/hero/ProductHero";
import { heroProducts, showcaseSlides } from "@/components/hero/slides";
import { BottomNav } from "@/components/layout/BottomNav";
import { Providers } from "@/components/providers";
import { Checkout } from "@/components/checkout/Checkout";
import { MyOrders } from "@/components/orders/MyOrders";
import { OrderTracker } from "@/components/orders/OrderTracker";
import { SearchView } from "@/components/search/SearchView";
import { buildSearchIndex } from "@/lib/search";
import { BrandPhrase } from "@/components/ui/BrandPhrase";
import { BUSINESS_CATEGORIES } from "@/config/businesses.seed";
import { demoBusinesses, demoZones } from "@/lib/data/seed-adapter";

const menus = demoBusinesses();
const zones = demoZones();
const searchIndex = buildSearchIndex(menus);
(window as unknown as { __SLUGS__: string[] }).__SLUGS__ = menus.map((m) => m.slug);

const minFee = zones.length ? Math.min(...zones.map((z) => z.delivery_fee)) : 0;

function Home() {
  const openCount = menus.filter((b) => b.is_open).length;
  const categories = [...new Set(menus.map((b) => b.category))];
  const slides = showcaseSlides([...menus].sort((a, b) => Number(b.is_open) - Number(a.is_open)), minFee);
  return (
    <>
      <ProductHero
        slides={slides}
        autoplayMs={4000}
        header={<HeroTopBar title="De Aquí a Tu Mesa" subtitle="Delivery en La Grita" links={[{ href: "#negocios", label: "Negocios" }]} />}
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
            <span className="h-2 w-2 rounded-full bg-success" /> {openCount} de {menus.length} negocios abiertos ahora
          </p>
        </section>
        <nav aria-label="Categorías" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
          {categories.map((c) => {
            const cat = BUSINESS_CATEGORIES[c as keyof typeof BUSINESS_CATEGORIES];
            return <span key={c} className="shrink-0 rounded-full border border-line px-4 py-2.5 text-sm font-semibold">{cat ? `${cat.emoji} ${cat.label}` : c}</span>;
          })}
        </nav>
        <section id="negocios" className="scroll-mt-6 pb-12">
          <h2 className="mb-4 text-2xl font-extrabold">Negocios aliados</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {menus.map((b) => <BusinessCard key={b.id} business={b} heroProduct={heroProducts(b)[0]?.product} minFee={minFee} />)}
          </div>
        </section>
      </main>
      <CartDrawer />
      <FloatingCartButton />
    </>
  );
}

function Soon() {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div>
        <p className="display text-4xl text-cream">En construcción</p>
        <p className="mt-3 text-muted">Esta parte llega en las siguientes fases. Esta es una vista previa de la tienda.</p>
        <a href="#inicio" className="mt-6 inline-block rounded-full bg-terracotta px-6 py-3 font-bold text-ink">Volver al inicio</a>
      </div>
    </main>
  );
}

const sub = (cb: () => void) => { window.addEventListener("hashchange", cb); return () => window.removeEventListener("hashchange", cb); };
function App() {
  const hash = useSyncExternalStore(sub, () => location.hash.replace(/^#/, ""));
  const [path, query = ""] = hash.split("?");
  const params = new URLSearchParams(query);
  const [first, second] = path.split("/");
  const business = menus.find((m) => m.slug === first);
  useEffect(() => { if (path !== "negocios") window.scrollTo(0, 0); }, [path]);
  let view: React.ReactNode;
  if (business && second === "pedido") view = <Checkout key={path} business={business} zones={zones} />;
  else if (business) view = <BusinessExperience key={business.slug} business={business} minFee={minFee} />;
  else if (first === "pedido" && second) view = <OrderTracker key={second} code={decodeURIComponent(second)} token={params.get("t")} />;
  else if (path === "pedidos") view = <MyOrders />;
  else if (path === "buscar") view = <SearchView index={searchIndex} initialQuery={params.get("q") ?? ""} />;
  else if (path === "proximamente") view = <Soon />;
  else view = <Home />;
  return (
    <Providers>
      <div className="pb-safe-nav md:pb-0">
        {view}
      </div>
      <BottomNav />
    </Providers>
  );
}

createRoot(document.getElementById("app")!).render(<App />);
