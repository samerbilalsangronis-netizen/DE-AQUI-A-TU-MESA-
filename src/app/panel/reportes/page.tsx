import { ReportsView } from "@/components/reports/ReportsView";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Reportes" };

export default async function ReportsPage() {
  const { business } = await getPanelContext("/panel/reportes", ["business_owner"]);
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl print:hidden">Reportes</h1>
      <ReportsView businessId={business.id} title={business.name} fileTag={business.slug} />
    </div>
  );
}
