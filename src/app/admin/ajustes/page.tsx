import { SettingsAdmin } from "@/components/admin/SettingsAdmin";
import { getAdminContext, loadAccounts, loadAdminDirectory } from "@/lib/admin";

export const metadata = { title: "Ajustes" };

export default async function AdminSettingsPage() {
  await getAdminContext("/admin/ajustes");
  const dir = await loadAdminDirectory();
  const admins = (await loadAccounts(dir)).filter((a) => a.role === "admin");
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl">Ajustes</h1>
      <SettingsAdmin settings={dir.settings} admins={admins} />
    </div>
  );
}
