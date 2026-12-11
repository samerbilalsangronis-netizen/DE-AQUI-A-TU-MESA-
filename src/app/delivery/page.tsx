import { PhaseNotice } from "@/components/panel/PanelShell";

export const metadata = { title: "Delivery" };

export default function DeliveryPage() {
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Tus entregas</h1>
      <PhaseNotice phase="Fase 4">
        Interruptor &quot;Estoy disponible&quot;, pedidos disponibles con despacho &quot;el primero que acepta, se lo lleva&quot;
        (la RPC atómica ya está lista y probada), entrega activa e historial de ganancias.
      </PhaseNotice>
    </div>
  );
}
