"use client";
import { Database, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { demoClearSamples, demoHasSamples, demoSeedHistory, onDemoOrdersChange, type DemoSampleBusiness } from "@/lib/orders/demo";

/** Solo en modo demo: cargar o borrar 30 días de pedidos de ejemplo para ver las métricas */
export function DemoSamples({
  businesses,
  zones,
  scope,
}: {
  businesses: DemoSampleBusiness[];
  zones: { name: string; delivery_fee: number; eta_minutes: number }[];
  /** negocio al que se limita el borrado (panel); sin valor = todos (admin) */
  scope?: string;
}) {
  const [has, setHas] = useState(false);
  useEffect(() => {
    const check = () => setHas(demoHasSamples(scope));
    check();
    return onDemoOrdersChange(check);
  }, [scope]);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-warning/40 p-3 text-sm">
      <p className="flex-1 text-muted">
        <b className="text-warning">Demo:</b> {has ? "estás viendo pedidos de ejemplo." : "carga 30 días de pedidos de ejemplo para ver las métricas con datos."}
      </p>
      {has ? (
        <button type="button" onClick={() => demoClearSamples(scope)} className="pressable inline-flex items-center gap-2 rounded-full bg-cream/5 px-4 py-2 font-semibold">
          <Trash2 className="h-4 w-4" /> Borrar ejemplo
        </button>
      ) : (
        <button type="button" onClick={() => demoSeedHistory(businesses, zones)} className="pressable inline-flex items-center gap-2 rounded-full bg-warning px-4 py-2 font-bold text-ink">
          <Database className="h-4 w-4" /> Cargar ejemplo
        </button>
      )}
    </div>
  );
}
