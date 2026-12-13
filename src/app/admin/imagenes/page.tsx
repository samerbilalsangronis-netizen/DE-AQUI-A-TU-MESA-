import { ImagesOverview } from "@/components/admin/ImagesOverview";
import { getAdminContext, loadAdminDirectory } from "@/lib/admin";
import { getBusinessWithMenu } from "@/lib/data/catalog";
import { countImages, type ImageCounts } from "@/lib/images/status";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Fotos" };

type Row = { business_id: string; image_cutout_url: string | null };

export default async function AdminImagesPage() {
  await getAdminContext("/admin/imagenes");
  const dir = await loadAdminDirectory();
  let rows: Row[] = [];
  if (isSupabaseConfigured) {
    const sb = await getSupabaseServerClient();
    const { data, error } = await sb.from("products").select("business_id, image_cutout_url").limit(10000);
    if (error) throw error;
    rows = (data ?? []) as Row[];
  } else {
    const menus = await Promise.all(dir.businesses.map((b) => getBusinessWithMenu(b.slug)));
    rows = menus.flatMap((m) => (m ? m.categories.flatMap((c) => c.products) : []));
  }
  const counts: Record<string, ImageCounts> = {};
  for (const b of dir.businesses) counts[b.id] = countImages(rows.filter((r) => r.business_id === b.id));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-4xl md:text-5xl">Fotos y menús</h1>
        <p className="mt-1 text-sm text-muted">Sube las fotos de cada producto (el fondo liso se quita solo) o carga un menú pegándolo como texto.</p>
      </div>
      <ImagesOverview businesses={dir.businesses} counts={counts} />
    </div>
  );
}
