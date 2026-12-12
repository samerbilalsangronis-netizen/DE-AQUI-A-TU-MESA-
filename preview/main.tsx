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
import { Kitchen } from "@/components/kitchen/Kitchen";
import { MenuEditor } from "@/components/menu/MenuEditor";
import { PanelShell } from "@/components/panel/PanelShell";
import { Settings } from "@/components/settings/Settings";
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
        header={<HeroTopBar title="De Aquí a Tu Mesa" subtitle="Delivery en La Grita" links={[{ href: "#negocios", label: "Negocios" }, { href: "#panel", label: "Soy aliado" }]} />}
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

/** Panel del negocio en modo demo: #panel/<negocio>/<cocina|menu|ajustes> */
function PanelPicker() {
  return (
    <main className="mx-auto max-w-sm px-5 py-14">
      <h1 className="display text-5xl">Panel de aliados</h1>
      <p className="mb-6 mt-3 text-muted">Modo demo: entra al panel de un negocio. Haz un pedido en la tienda (en otra pestaña) y llegará a su cocina con alarma.</p>
      <div className="grid gap-2">
        {menus.map((b) => (
          <a key={b.slug} href={`#panel/${b.slug}/cocina`} className="pressable flex h-14 items-center gap-3 rounded-2xl bg-ink-2 px-4 font-bold hover:bg-cream/5">
            <span className="h-6 w-6 shrink-0 rounded-full" style={{ backgroundColor: b.theme.primary }} />
            {b.name}
          </a>
        ))}
      </div>
      <a href="#inicio" className="mt-8 inline-block text-sm font-bold text-muted underline">Volver a la tienda</a>
    </main>
  );
}

function PanelView({ slug, section }: { slug: string; section: string }) {
  const b = menus.find((m) => m.slug === slug);
  if (!b) return <PanelPicker />;
  const base = `/panel/${b.slug}`;
  const { categories, ...business } = b;
  return (
    <PanelShell
      title={b.name}
      subtitle={`Dueño de ${b.name} · Dueño`}
      theme={b.theme}
      logo={b.logo_url}
      logoutHref="/login"
      notice="Modo demo: los pedidos y cambios se guardan solo en este navegador."
      nav={[
        { href: `${base}/cocina`, label: "Cocina" },
        { href: `${base}/menu`, label: "Menú" },
        { href: `${base}/ajustes`, label: "Ajustes" },
        { href: "/", label: "Ver tienda" },
      ]}
    >
      {section === "menu" ? (
        <MenuEditor businessId={b.id} initial={categories} />
      ) : section === "ajustes" ? (
        <Settings business={business} staff={[]} demo />
      ) : (
        <Kitchen businessId={b.id} businessName={b.name} avgPrep={b.avg_prep_minutes} />
      )}
    </PanelShell>
  );
}

function Soon() {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div>
        <p className="display text-4xl text-cream">En construcción</p>
        <p className="mt-3 text-muted">Esta parte llega en las siguientes fases. Esta es una vista previa de la tienda.</p>
        <a href="#inicio" className="mt-6 inline-block rounded-full bg-terracotta px-6 py-3 font-bold text-ink">Volver al inicio</a>
        <a href="#panel" className="mt-4 block text-sm font-bold text-muted underline">¿Tienes un negocio? Entra al panel de aliados (demo)</a>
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
  else if (first === "panel") view = second ? <PanelView slug={second} section={path.split("/")[2] ?? "cocina"} /> : <PanelPicker />;
  else if (path === "proximamente") view = <Soon />;
  else view = <Home />;
  return (
    <Providers>
      <div className={first === "panel" ? "" : "pb-safe-nav md:pb-0"}>
        {view}
      </div>
      {first !== "panel" && <BottomNav />}
    </Providers>
  );
}

createRoot(document.getElementById("app")!).render(<App />);
