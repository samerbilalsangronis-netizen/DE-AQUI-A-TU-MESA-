import { ChefHat, Settings, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { PhaseNotice } from "@/components/panel/PanelShell";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Panel" };

export default async function PanelHome() {
  // el staff va directo a /panel/cocina
  const { business } = await getPanelContext("/panel", ["business_owner"]);
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Hola, {business.name}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Estado" value={business.is_open ? "Abierto" : "Cerrado"} />
        <Stat label="Preparación promedio" value={`${business.avg_prep_minutes} min`} />
        <Stat label="Calificación" value={business.rating_count ? `${Number(business.rating).toFixed(1)} ★` : "—"} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Shortcut href="/panel/cocina" icon={<ChefHat className="h-6 w-6" />} title="Cocina" text="Pedidos en vivo con alarma" />
        <Shortcut href="/panel/menu" icon={<UtensilsCrossed className="h-6 w-6" />} title="Menú" text="Productos, precios y agotados" />
        <Shortcut href="/panel/ajustes" icon={<Settings className="h-6 w-6" />} title="Ajustes" text="Abrir/cerrar, horarios y pagos" />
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

function Shortcut({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="pressable flex items-center gap-4 rounded-[var(--radius-card)] bg-ink-2 p-5 hover:bg-cream/5">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-on-brand">{icon}</span>
      <span>
        <span className="block font-extrabold">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </Link>
  );
}
