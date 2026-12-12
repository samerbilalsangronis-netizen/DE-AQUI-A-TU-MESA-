import type { OrderStatus, PaymentMethod } from "@/types/domain";

/** Pedido tal como lo ve la cocina del negocio (más datos que el seguimiento público) */
export interface KitchenOrder {
  id: string;
  code: string;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  address: string;
  address_reference: string | null;
  zone_name: string | null;
  payment_method: PaymentMethod;
  /** Ruta en el bucket privado (o data URL en modo demo) */
  payment_proof_url: string | null;
  payment_verified: boolean;
  cash_change_for: number | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  notes: string | null;
  prep_eta_minutes: number | null;
  cancel_reason: string | null;
  created_at: string;
  accepted_at: string | null;
  preparing_at: string | null;
  ready_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  rejected_at: string | null;
  cancelled_at: string | null;
  driver: { name: string | null; phone: string | null; vehicle: string | null } | null;
  items: { name: string; quantity: number; unit_price: number; options: { name: string }[]; notes: string | null }[];
}

export interface KitchenRepo {
  list(): Promise<KitchenOrder[]>;
  /** Avisa cuando algo cambió (Realtime o, en demo, el almacenamiento del navegador) */
  subscribe(onChange: () => void, onStatus?: (live: boolean) => void): () => void;
  setStatus(id: string, status: OrderStatus, opts?: { reason?: string; eta?: number }): Promise<void>;
  setPaymentVerified(id: string, verified: boolean): Promise<void>;
  /** URL para ver el comprobante (firmada y temporal con Supabase) */
  proofUrl(path: string): Promise<string | null>;
}

/** Columnas del tablero de cocina */
export const KITCHEN_COLUMNS: { key: string; title: string; statuses: OrderStatus[] }[] = [
  { key: "new", title: "Nuevos", statuses: ["pending"] },
  { key: "prep", title: "En preparación", statuses: ["accepted", "preparing"] },
  { key: "ready", title: "Listos", statuses: ["ready_for_pickup"] },
  { key: "road", title: "En camino", statuses: ["picked_up"] },
];
export const FINISHED: OrderStatus[] = ["delivered", "rejected", "cancelled"];
