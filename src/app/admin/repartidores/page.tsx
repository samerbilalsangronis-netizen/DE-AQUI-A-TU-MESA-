import { DriversAdmin } from "@/components/admin/DriversAdmin";
import { getAdminContext, loadAccounts, loadAdminDirectory } from "@/lib/admin";

export const metadata = { title: "Repartidores" };

export default async function AdminDriversPage() {
  await getAdminContext("/admin/repartidores");
  const dir = await loadAdminDirectory();
  const accounts = (await loadAccounts(dir)).filter((a) => a.role === "driver");
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl">Repartidores</h1>
      <DriversAdmin drivers={dir.drivers} accounts={accounts} />
    </div>
  );
}
