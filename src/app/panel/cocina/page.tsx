import { PhaseNotice } from "@/components/panel/PanelShell";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Cocina" };

export default async function KitchenPage() {
  const { business } = await getPanelContext("/panel/cocina");
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Cocina · {business.name}</h1>
      <PhaseNotice phase="Fase 3">
        Pantalla KDS en tiempo real: Nuevos · En preparación · Listos · En camino, con alerta sonora repetida y Wake Lock.
      </PhaseNotice>
    </div>
  );
}
