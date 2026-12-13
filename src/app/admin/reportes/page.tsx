import { ReportsView } from "@/components/reports/ReportsView";
import { getAdminContext } from "@/lib/admin";

export const metadata = { title: "Reportes" };

export default async function AdminReportsPage() {
  await getAdminContext("/admin/reportes");
  return (
    <div className="space-y-5">
      <h1 className="display text-4xl md:text-5xl print:hidden">Reportes</h1>
      <ReportsView businessId={null} title="De Aquí a Tu Mesa · Todos los negocios" fileTag="todos" />
    </div>
  );
}
