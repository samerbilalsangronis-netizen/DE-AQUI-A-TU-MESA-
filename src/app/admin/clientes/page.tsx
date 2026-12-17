import { CustomersAdmin } from "@/components/admin/CustomersAdmin";
import { getAdminContext } from "@/lib/admin";

export const metadata = { title: "Clientes" };

export default async function AdminCustomersPage() {
  await getAdminContext("/admin/clientes");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-4xl md:text-5xl">Clientes</h1>
        <p className="mt-2 text-sm text-muted">Revisa las cédulas, bloquea cuentas y da claves temporales a quien te escriba por WhatsApp.</p>
      </div>
      <CustomersAdmin />
    </div>
  );
}
