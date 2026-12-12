import { Kitchen } from "@/components/kitchen/Kitchen";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Cocina" };

export default async function KitchenPage() {
  const { business } = await getPanelContext("/panel/cocina");
  return <Kitchen businessId={business.id} businessName={business.name} avgPrep={business.avg_prep_minutes} />;
}
