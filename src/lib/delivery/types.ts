import type { OrderStatus, PaymentMethod } from "@/types/domain";

/** Pedido tal como lo ve el repartidor */
export interface DriverOrder {
  id: string;
  code: string;
  status: OrderStatus;
  business: { name: string; address: string | null; phone: string | null; logo_url: string | null; color: string | null };
  zone_name: string | null;
  zone_eta: number | null;
  customer_name: string;
  customer_phone: string;
  address: string;
  address_reference: string | null;
  lat: number | null;
  lng: number | null;
  payment_method: PaymentMethod;
  payment_verified: boolean;
  cash_change_for: number | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  /** Lo que gana el repartidor (asignado) o ganaría (disponible) */
  earning: number;
  notes: string | null;
  prep_eta_minutes: number | null;
  items_count: number;
  created_at: string;
  accepted_at: string | null;
  ready_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  /** true si está asignado a mí */
  mine: boolean;
}

export interface DriverEarnings {
  deliveries: number;
  earned: number;
  cash_to_remit: number;
  by_day: { day: string; deliveries: number; earned: number }[];
}

export interface DriverSnapshot {
  online: boolean;
  /** Disponibles para tomar (sin asignar, en estado despachable) */
  available: DriverOrder[];
  /** Mis entregas en curso */
  active: DriverOrder[];
  /** Mis entregas terminadas o canceladas de hoy */
  today: DriverOrder[];
  /** Minutos sin que nadie acepte antes de reenviar la alerta */
  dispatchTimeout: number;
}

export interface DriverRepo {
  snapshot(): Promise<DriverSnapshot>;
  earnings(from: Date, to: Date): Promise<DriverEarnings>;
  subscribe(onChange: () => void, onStatus?: (live: boolean) => void): () => void;
  setOnline(online: boolean): Promise<void>;
  heartbeat(): Promise<void>;
  /** "El primero que acepta, se lo lleva": lanza DAM_ORDER_TAKEN si otro llegó antes */
  accept(id: string): Promise<void>;
  release(id: string, reason: string): Promise<void>;
  setStatus(id: string, status: "picked_up" | "delivered"): Promise<void>;
  /** Foto de entrega opcional */
  uploadPhoto(id: string, file: File): Promise<void>;
}

export const CASH: PaymentMethod[] = ["efectivo_cop", "efectivo_usd", "efectivo_bs"];
export const isCash = (m: PaymentMethod) => CASH.includes(m);

/** Enlace a Google Maps (por coordenadas si las hay, si no por dirección) */
export function mapsHref(address: string, lat?: number | null, lng?: number | null, town = "La Grita, Táchira"): string {
  const q = lat != null && lng != null ? `${lat},${lng}` : `${address}, ${town}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
}
