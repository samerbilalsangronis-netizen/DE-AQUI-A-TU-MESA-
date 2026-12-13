import { BusinessesAdmin } from "@/components/admin/BusinessesAdmin";
import { getAdminContext, loadAccounts, loadAdminDirectory } from "@/lib/admin";

export const metadata = { title: "Negocios" };

export default async function AdminBusinessesPage() {
  await getAdminContext("/admin/negocios");
  const dir = await loadAdminDirectory();
  const accounts = (await loadAccounts(dir)).filter((a) => a.role === "business_owner" || a.role === "business_staff");
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl">Negocios</h1>
      <BusinessesAdmin businesses={dir.businesses} accounts={accounts} />
    </div>
  );
}
