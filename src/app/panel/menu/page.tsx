import { MenuEditor } from "@/components/menu/MenuEditor";
import { getBusinessWithMenu } from "@/lib/data/catalog";
import { getPanelContext } from "@/lib/panel";
import { revalidateStore } from "../actions";

export const metadata = { title: "Menú" };

export default async function MenuPage() {
  const { business } = await getPanelContext("/panel/menu", ["business_owner"]);
  const full = await getBusinessWithMenu(business.slug);
  return <MenuEditor businessId={business.id} businessName={business.name} mood={business.theme.hero_effect} initial={full?.categories ?? []} onSaved={revalidateStore} />;
}
