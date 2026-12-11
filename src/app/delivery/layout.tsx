import { PanelShell } from "@/components/panel/PanelShell";
import { requireRole } from "@/lib/auth";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function DeliveryLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["driver"], "/delivery");
  return (
    <PanelShell title={profile.full_name ?? "Repartidor"} subtitle="Panel del repartidor">
      {children}
    </PanelShell>
  );
}
