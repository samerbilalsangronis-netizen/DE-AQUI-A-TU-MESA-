import { PanelShell } from "@/components/panel/PanelShell";
import { getPanelContext } from "@/lib/panel";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { profile, business, isOwner, demo } = await getPanelContext("/panel");
  const nav = isOwner
    ? [
        { href: "/panel", label: "Inicio" },
        { href: "/panel/cocina", label: "Cocina" },
        { href: "/panel/reportes", label: "Reportes" },
        { href: "/panel/menu", label: "Menú" },
        { href: "/panel/ajustes", label: "Ajustes" },
      ]
    : [{ href: "/panel/cocina", label: "Cocina" }];
  return (
    <PanelShell
      title={business.name}
      subtitle={`${profile.full_name ?? profile.email} · ${isOwner ? "Dueño" : "Cocina"}`}
      theme={business.theme}
      logo={business.logo_url}
      nav={nav}
      notice={demo ? "Modo demo: los pedidos y cambios se guardan solo en este navegador." : undefined}
    >
      {children}
    </PanelShell>
  );
}
