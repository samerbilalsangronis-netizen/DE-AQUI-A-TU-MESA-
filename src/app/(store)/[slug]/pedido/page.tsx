import { notFound } from "next/navigation";
import { Checkout } from "@/components/checkout/Checkout";
import { getBusinessWithMenu, getBusinesses, getZones } from "@/lib/data/catalog";

export const metadata = { title: "Finalizar pedido", robots: { index: false } };
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getBusinesses()).map((b) => ({ slug: b.slug }));
}

/** Checkout: los datos del negocio y las zonas vienen del servidor; el carrito, del teléfono. */
export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [b, zones] = await Promise.all([getBusinessWithMenu(slug), getZones()]);
  if (!b) notFound();
  return (
    <Checkout
      business={{
        id: b.id,
        slug: b.slug,
        name: b.name,
        phone: b.phone,
        whatsapp: b.whatsapp,
        address: b.address,
        logo_url: b.logo_url,
        theme: b.theme,
        is_open: b.is_open,
        min_order: b.min_order,
        payment_info: b.payment_info,
        accepted_payment_methods: b.accepted_payment_methods,
        avg_prep_minutes: b.avg_prep_minutes,
      }}
      zones={zones.filter((z) => z.is_active)}
    />
  );
}
