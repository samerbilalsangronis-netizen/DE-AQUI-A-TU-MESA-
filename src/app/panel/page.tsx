import { ChefHat, FileText, Settings, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { BusinessDashboard } from "@/components/reports/BusinessDashboard";
import { demoSampleFor } from "@/lib/reports/demoSample";
import { getPanelContext } from "@/lib/panel";

export const metadata = { title: "Panel" };

export default async function PanelHome() {
  // el staff va directo a /panel/cocina
  const { business, demo } = await getPanelContext("/panel", ["business_owner"]);
  const demoSample = demo ? await demoSampleFor(business.slug) : undefined;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-4xl md:text-5xl">Hola, {business.name}</h1>
          <p className="mt-1 text-sm text-muted">{business.is_open ? "● Abierto ahora" : "Cerrado"} · Preparación estimada {business.avg_prep_minutes} min</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Shortcut href="/panel/cocina" icon={<ChefHat className="h-5 w-5" />} title="Cocina" text="Pedidos en vivo" />
        <Shortcut href="/panel/reportes" icon={<FileText className="h-5 w-5" />} title="Reportes" text="Pedidos y cierre de caja" />
        <Shortcut href="/panel/menu" icon={<UtensilsCrossed className="h-5 w-5" />} title="Menú" text="Precios y agotados" />
        <Shortcut href="/panel/ajustes" icon={<Settings className="h-5 w-5" />} title="Ajustes" text="Horarios y pagos" />
      </div>
      <BusinessDashboard businessId={business.id} rating={Number(business.rating)} ratingCount={business.rating_count} demoSample={demoSample} />
    </div>
  );
}

function Shortcut({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="pressable flex items-center gap-3 rounded-[var(--radius-card)] bg-ink-2 p-4 hover:bg-cream/5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-on-brand">{icon}</span>
      <span className="min-w-0">
        <span className="block font-extrabold">{title}</span>
        <span className="block truncate text-xs text-muted">{text}</span>
      </span>
    </Link>
  );
}
