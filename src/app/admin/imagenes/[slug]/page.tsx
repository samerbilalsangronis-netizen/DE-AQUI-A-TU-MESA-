import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BusinessImages } from "@/components/admin/BusinessImages";
import { getAdminContext, loadAdminDirectory } from "@/lib/admin";
import { getBusinessWithMenu } from "@/lib/data/catalog";

export const metadata = { title: "Fotos del negocio" };

export default async function AdminBusinessImagesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await getAdminContext(`/admin/imagenes/${slug}`);
  const dir = await loadAdminDirectory();
  const business = dir.businesses.find((b) => b.slug === slug);
  if (!business) notFound();
  const full = await getBusinessWithMenu(slug);
  return (
    <div className="space-y-4">
      <Link href="/admin/imagenes" className="inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-cream">
        <ArrowLeft className="h-4 w-4" /> Todos los negocios
      </Link>
      <BusinessImages
        business={{ id: business.id, slug: business.slug, name: business.name, mood: business.theme.hero_effect }}
        initial={full?.categories ?? []}
      />
    </div>
  );
}
