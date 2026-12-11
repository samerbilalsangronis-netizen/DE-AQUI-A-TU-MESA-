import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductPlaceholder } from "@/components/product/ProductPlaceholder";
import { BusinessTheme } from "@/components/theme/BusinessTheme";
import { BrandPhrase } from "@/components/ui/BrandPhrase";
import { getBusinessWithMenu, getBusinesses } from "@/lib/data/catalog";
import { formatUSD } from "@/lib/format";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getBusinesses()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBusinessWithMenu(slug);
  if (!b) return {};
  return { title: b.name, description: b.brand_phrase ?? b.description ?? undefined };
}

/** La barra del navegador toma el color del negocio */
export async function generateViewport({ params }: { params: Promise<{ slug: string }> }): Promise<Viewport> {
  const { slug } = await params;
  const b = await getBusinessWithMenu(slug);
  return { themeColor: b?.theme.primary ?? "#0F0D0B" };
}

/** Perfil de negocio — versión base (Fase 1): tema por negocio + menú por categorías. */
export default async function BusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = await getBusinessWithMenu(slug);
  if (!business) notFound();

  return (
    <BusinessTheme theme={business.theme} className="min-h-dvh bg-brand-bg text-brand-text">
      <header className="relative overflow-hidden bg-brand pt-safe text-on-brand">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-4">
          <Link href="/" className="pressable inline-flex h-12 w-12 items-center justify-center rounded-full bg-black/15" aria-label="Volver">
            <ArrowLeft />
          </Link>
          <h1 className="display mt-6 text-[56px] md:text-[96px]">{business.name}</h1>
          <p className="on-brand mt-2 text-lg font-semibold">
            <BrandPhrase phrase={business.brand_phrase ?? ""} highlight={business.brand_highlight} />
          </p>
          <p className="mt-3 text-sm font-bold opacity-80">
            {business.is_open ? "● Abierto ahora" : "Cerrado"} · {business.address}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {business.categories.map((cat) => (
          <section key={cat.id} className="mb-10">
            <h2 className="display mb-4 text-3xl">{cat.name}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {cat.products.map((p) => (
                <li key={p.id} className="flex items-center gap-4 rounded-[20px] bg-white/[0.04] p-3">
                  <ProductPlaceholder name={p.name} color={p.bg_color} className="w-20 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold">{p.name}</h3>
                    <p className="line-clamp-2 text-sm opacity-70">{p.description}</p>
                    <p className="mt-1 font-extrabold text-brand">{formatUSD(p.price)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </BusinessTheme>
  );
}
