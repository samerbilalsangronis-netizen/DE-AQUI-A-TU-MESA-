import { PanelShell } from "@/components/panel/PanelShell";
import { requireRole } from "@/lib/auth";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["admin"], "/admin");
  return (
    <PanelShell title="Administración" subtitle={profile.email ?? undefined}>
      {children}
    </PanelShell>
  );
}
