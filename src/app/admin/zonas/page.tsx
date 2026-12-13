import { ZonesAdmin } from "@/components/admin/ZonesAdmin";
import { getAdminContext, loadAdminDirectory } from "@/lib/admin";

export const metadata = { title: "Zonas" };

export default async function AdminZonesPage() {
  await getAdminContext("/admin/zonas");
  const dir = await loadAdminDirectory();
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl">Zonas y tarifas</h1>
      <ZonesAdmin zones={dir.zones} driverFeePercent={dir.settings.driver_fee_percent} />
    </div>
  );
}
