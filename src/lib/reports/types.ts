import type { KitchenOrder } from "@/lib/kitchen/types";

/** Pedido para métricas y reportes (negocio o admin) */
export interface ReportOrder extends KitchenOrder {
  business_id: string;
  business_name: string;
  driver_id: string | null;
  driver_earning: number | null;
  /** Solo demo: historial de ejemplo */
  sample?: boolean;
}

export interface ReportsRepo {
  /** Pedidos creados en [from, to). RLS: el negocio solo ve los suyos; el admin, todos. */
  orders(from: Date, to: Date): Promise<ReportOrder[]>;
}
