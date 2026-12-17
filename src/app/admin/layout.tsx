import { PanelShell } from "@/components/panel/PanelShell";
import { getAdminContext } from "@/lib/admin";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { email, demo } = await getAdminContext("/admin");
  return (
    <PanelShell
      title="Administración"
      subtitle={email ?? undefined}
      nav={[
        { href: "/admin", label: "Resumen" },
        { href: "/admin/reportes", label: "Reportes" },
        { href: "/admin/negocios", label: "Negocios" },
        { href: "/admin/clientes", label: "Clientes" },
        { href: "/admin/imagenes", label: "Fotos" },
        { href: "/admin/repartidores", label: "Repartidores" },
        { href: "/admin/zonas", label: "Zonas" },
        { href: "/admin/ajustes", label: "Ajustes" },
      ]}
      notice={demo ? "Modo demo: los pedidos se guardan solo en este navegador y los cambios de administración no se guardan (el menú, las fotos y los clientes de prueba sí, en este navegador)." : undefined}
    >
      {children}
    </PanelShell>
  );
}
