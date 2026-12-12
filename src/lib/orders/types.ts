import type { BusinessTheme, OrderStatus, PaymentMethod } from "@/types/domain";

/** Lo que devuelve place_order */
export interface PlacedOrder {
  id: string;
  code: string;
  tracking_token: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
}

/** Lo que devuelve get_order_tracking (vista pública y acotada del pedido) */
export interface OrderTracking {
  id: string;
  code: string;
  status: OrderStatus;
  customer_name: string;
  address: string;
  payment_method: PaymentMethod;
  payment_verified: boolean;
  subtotal: number;
  delivery_fee: number;
  total: number;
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
  zone: { name: string; eta_minutes: number } | null;
  business: { name: string; slug: string; phone: string | null; whatsapp: string | null; logo_url: string | null; theme: BusinessTheme } | null;
  driver: { name: string | null; phone: string | null; vehicle: string | null } | null;
  items: { name: string; quantity: number; unit_price: number; options: { name: string }[]; notes: string | null }[];
  reviewed: boolean;
}

export interface CheckoutCustomer {
  name: string;
  phone: string;
  address: string;
  address_reference?: string;
  zone_id: string;
  lat?: number;
  lng?: number;
}

export interface CheckoutPayment {
  method: PaymentMethod;
  /** Captura del comprobante (pago móvil, Zelle, Binance) */
  proof?: File | null;
  cash_change_for?: number;
}

export interface CheckoutItem {
  product_id: string;
  quantity: number;
  option_ids: string[];
  notes?: string;
}

export interface CheckoutInput {
  businessId: string;
  customer: CheckoutCustomer;
  payment: CheckoutPayment;
  items: CheckoutItem[];
  notes?: string;
}

/** Datos que el modo demo necesita para "simular" el pedido sin base de datos */
export interface DemoContext {
  business: NonNullable<OrderTracking["business"]>;
  isOpen: boolean;
  minOrder: number;
  businessAddress?: string | null;
  zone: { id: string; name: string; eta_minutes: number; delivery_fee: number };
  items: { name: string; quantity: number; unit_price: number; options: { name: string }[]; notes: string | null }[];
}

export const PROOF_METHODS: PaymentMethod[] = ["pago_movil", "zelle", "binance"];
export const CASH_METHODS: PaymentMethod[] = ["efectivo_cop", "efectivo_usd", "efectivo_bs"];

/** Pasos de la línea de tiempo del cliente */
export const TRACKING_STEPS: { status: OrderStatus; at: keyof OrderTracking }[] = [
  { status: "pending", at: "created_at" },
  { status: "accepted", at: "accepted_at" },
  { status: "preparing", at: "preparing_at" },
  { status: "ready_for_pickup", at: "ready_at" },
  { status: "picked_up", at: "picked_up_at" },
  { status: "delivered", at: "delivered_at" },
];
