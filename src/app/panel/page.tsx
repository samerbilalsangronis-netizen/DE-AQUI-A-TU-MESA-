import { PhaseNotice } from "@/components/panel/PanelShell";
import { requireRole } from "@/lib/auth";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Panel" };

export default async function PanelHome() {
  await requireRole(["business_owner"], "/panel"); // el staff va directo a /panel/cocina
  const { business } = await getPanelContext("/panel");
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Hola, {business.name}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Estado" value={business.is_open ? "Abierto" : "Cerrado"} />
        <Stat label="Preparación promedio" value={`${business.avg_prep_minutes} min`} />
        <Stat label="Calificación" value={business.rating_count ? `${Number(business.rating).toFixed(1)} ★` : "—"} />
      </div>
      <PhaseNotice phase="Fase 6">Dashboard con ventas, horas pico, productos top y reportes exportables.</PhaseNotice>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-ink-2 p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-brand">{value}</p>
    </div>
  );
}
