import { PanelShell } from "@/components/panel/PanelShell";
import { getDriverContext } from "@/lib/delivery/context";

// Siempre por request: depende de la sesión del usuario
export const dynamic = "force-dynamic";

export default async function DeliveryLayout({ children }: { children: React.ReactNode }) {
  const { name, demo } = await getDriverContext("/delivery");
  return (
    <PanelShell
      title={name}
      subtitle="Repartidor · De Aquí a Tu Mesa"
      notice={demo ? "Modo demo: abre la tienda en otra pestaña y haz un pedido para verlo llegar." : undefined}
    >
      {children}
    </PanelShell>
  );
}
