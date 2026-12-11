import { PanelShell } from "@/components/panel/PanelShell";
import { getPanelContext } from "@/lib/panel";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { profile, business } = await getPanelContext("/panel");
  const isOwner = profile.role === "business_owner";
  const nav = isOwner
    ? [
        { href: "/panel", label: "Métricas" },
        { href: "/panel/cocina", label: "Cocina" },
        { href: "/panel/menu", label: "Menú" },
        { href: "/panel/reportes", label: "Reportes" },
        { href: "/panel/ajustes", label: "Ajustes" },
      ]
    : [{ href: "/panel/cocina", label: "Cocina" }];
  return (
    <PanelShell
      title={business.name}
      subtitle={`${profile.full_name ?? profile.email} · ${isOwner ? "Dueño" : "Cocina"}`}
      theme={business.theme}
      nav={nav}
    >
      {children}
    </PanelShell>
  );
}
