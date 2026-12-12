import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { BusinessExperience } from "@/components/business/BusinessExperience";
import { getBusinessWithMenu, getBusinesses, getZones } from "@/lib/data/catalog";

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

/** Perfil de negocio: hero de producto animado + menú + carrito. */
export default async function BusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [business, zones] = await Promise.all([getBusinessWithMenu(slug), getZones()]);
  if (!business) notFound();
  const minFee = zones.length ? Math.min(...zones.map((z) => z.delivery_fee)) : undefined;
  return <BusinessExperience business={business} minFee={minFee} />;
}
