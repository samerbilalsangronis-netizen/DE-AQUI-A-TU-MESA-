import { AdminOverview } from "@/components/admin/AdminOverview";
import { getAdminContext, loadAdminDirectory } from "@/lib/admin";
import { demoSampleAll } from "@/lib/reports/demoSample";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const { demo } = await getAdminContext("/admin");
  const directory = await loadAdminDirectory();
  const demoSample = demo ? await demoSampleAll(directory.businesses.map((b) => b.slug)) : undefined;
  return (
    <div className="space-y-6">
      <h1 className="display text-4xl md:text-5xl">Resumen</h1>
      <AdminOverview directory={directory} demoSample={demoSample} />
    </div>
  );
}
