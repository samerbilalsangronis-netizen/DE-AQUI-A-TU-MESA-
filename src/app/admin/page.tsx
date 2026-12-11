import { PhaseNotice } from "@/components/panel/PanelShell";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const supabase = await getSupabaseServerClient();
  const [{ count: businesses }, { count: drivers }, { count: orders }] = await Promise.all([
    supabase.from("businesses").select("*", { count: "exact", head: true }),
    supabase.from("drivers").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Resumen</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Negocios", businesses],
          ["Repartidores", drivers],
          ["Pedidos totales", orders],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-[var(--radius-card)] bg-ink-2 p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-extrabold text-terracotta">{value ?? 0}</p>
          </div>
        ))}
      </div>
      <PhaseNotice phase="Fases 6 y 7">CRUD de negocios, zonas y repartidores, pedidos en vivo, comisiones y módulo de imágenes.</PhaseNotice>
    </div>
  );
}
