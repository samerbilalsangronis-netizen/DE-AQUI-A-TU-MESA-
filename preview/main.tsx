import { useEffect, useState, useSyncExternalStore } from "react";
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
import { DriverPanel } from "@/components/delivery/DriverPanel";
import { MenuEditor } from "@/components/menu/MenuEditor";
import { PanelShell } from "@/components/panel/PanelShell";
import { Settings } from "@/components/settings/Settings";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProfileView } from "@/components/pwa/ProfileView";
import { DEMO_DOMAIN, DEMO_PASSWORD, demoDriverAccount, matchDemoAccount } from "@/config/demoAccounts";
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
        header={<HeroTopBar title="De Aquí a Tu Mesa" subtitle="Delivery en La Grita" links={[{ href: "#negocios", label: "Negocios" }] } />}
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
      <SiteFooter />
      <CartDrawer />
      <FloatingCartButton />
    </>
  );
}

/** Sesión del panel en la vista previa (solo demo: la contraseña real la valida Supabase Auth) */
const SESSION_KEY = "dam-demo-panel-session";
const DRIVER_SESSION_KEY = "dam-demo-driver-session";

/** Acceso de aliados: correo + contraseña de cada negocio (#panel o #aliados) */
function PanelLogin() {
  const [error, setError] = useState<string | null>(null);
  return (
    <main className="pt-safe mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="display text-5xl">Panel de aliados</h1>
      <p className="mb-6 mt-3 text-muted">Acceso para negocios y repartidores. Cada cuenta tiene su propia contraseña.</p>
      <p className="mb-6 rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning">
        Modo demo: negocios con <b>&lt;negocio&gt;@{DEMO_DOMAIN}</b> (ej. <b>fatness@{DEMO_DOMAIN}</b>), repartidores con{" "}
        <b>repartidor1@{DEMO_DOMAIN}</b> (1 a 3). Contraseña: <b>{DEMO_PASSWORD}</b>.
      </p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const acc = matchDemoAccount(String(f.get("email")), String(f.get("password")), menus.map((m) => m.slug));
          if (!acc) return setError("Correo o contraseña incorrectos");
          sessionStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(DRIVER_SESSION_KEY);
          if (acc.kind === "driver") {
            sessionStorage.setItem(DRIVER_SESSION_KEY, acc.id);
            location.hash = "delivery";
            return;
          }
          sessionStorage.setItem(SESSION_KEY, acc.slug);
          location.hash = `panel/${acc.slug}/cocina`;
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-muted">Correo</span>
          <input name="email" type="email" required autoComplete="username" placeholder="tu@correo.com" className="h-14 w-full rounded-2xl border border-line bg-ink-2 px-4 text-cream outline-none focus:border-terracotta" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-muted">Contraseña</span>
          <input name="password" type="password" required autoComplete="current-password" placeholder="••••••••" className="h-14 w-full rounded-2xl border border-line bg-ink-2 px-4 text-cream outline-none focus:border-terracotta" />
        </label>
        {error && <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
        <button className="pressable h-14 w-full rounded-full bg-terracotta text-base font-bold text-ink">Entrar</button>
      </form>
      <a href="#inicio" className="mt-8 text-center text-sm text-muted">¿Eres cliente? No necesitas cuenta: <b className="text-cream underline">pide aquí</b>.</a>
    </main>
  );
}

function PanelView({ slug, section }: { slug: string; section: string }) {
  const b = menus.find((m) => m.slug === slug);
  // cada negocio solo entra a SU panel
  if (!b || sessionStorage.getItem(SESSION_KEY) !== b.slug) return <PanelLogin />;
  const base = `/panel/${b.slug}`;
  const { categories, ...business } = b;
  return (
    <PanelShell
      title={b.name}
      subtitle={`Dueño de ${b.name} · Dueño`}
      theme={b.theme}
      logo={b.logo_url}
      logoutHref="/panel/salir"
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

function DriverView() {
  const acc = demoDriverAccount(sessionStorage.getItem(DRIVER_SESSION_KEY) ?? "");
  if (!acc) return <PanelLogin />;
  return (
    <PanelShell
      title={acc.name}
      subtitle="Repartidor · De Aquí a Tu Mesa"
      logoutHref="/panel/salir"
      notice="Modo demo: abre la tienda en otra pestaña y haz un pedido para verlo llegar."
    >
      <DriverPanel driverId={acc.id} driverName={acc.name} />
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
  else if (path === "panel/salir") {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(DRIVER_SESSION_KEY);
    view = <PanelLogin />;
  } else if (first === "panel") view = second ? <PanelView slug={second} section={path.split("/")[2] ?? "cocina"} /> : <PanelLogin />;
  else if (path === "aliados") view = <PanelLogin />;
  else if (path === "delivery") view = <DriverView />;
  else if (path === "perfil") view = <ProfileView />;
  else if (path === "proximamente") view = <Soon />;
  else view = <Home />;
  return (
    <Providers>
      <div className={first === "panel" || path === "aliados" || path === "delivery" ? "" : "pb-safe-nav md:pb-0"}>
        {view}
      </div>
      {first !== "panel" && path !== "aliados" && path !== "delivery" && <BottomNav />}
    </Providers>
  );
}

createRoot(document.getElementById("app")!).render(<App />);
