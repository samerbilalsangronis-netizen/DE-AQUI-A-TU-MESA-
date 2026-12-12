/**
 * Tipos de dominio compartidos por la app.
 * Reflejan las tablas de supabase/migrations. Cuando exista el proyecto en
 * Supabase se pueden complementar con `npm run db:types` (tipos generados).
 */

export type UserRole = "customer" | "business_owner" | "business_staff" | "driver" | "admin";

export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "picked_up",
  "delivered",
  "rejected",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["efectivo_cop", "pago_movil", "zelle", "binance", "efectivo_usd", "efectivo_bs"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type ImageStatus = "pending" | "prompt_ready" | "uploaded";

export interface BusinessTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  /** Efecto de fondo del hero. "embers": fondo negro con brasas y chispas (Épico). */
  hero_effect?: "embers";
  /** Logo horizontal para fondos oscuros / claros */
  wordmark?: string;
  wordmark_on_light?: string;
  /** El logo es de un solo color: en el hero se pinta con el color de texto del producto actual */
  wordmark_mono?: boolean;
  /** Nombre del producto estrella: abre el hero del negocio y lo representa en la portada */
  hero_product?: string;
}

/** Horario: clave de día → lista de rangos ["HH:MM","HH:MM"] */
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type OpeningHours = Partial<Record<DayKey, [string, string][]>>;

export interface PaymentInfo {
  pago_movil?: { bank: string; phone: string; id_number: string; holder: string };
  zelle?: { email: string; holder: string };
  binance?: { pay_id: string; email?: string; holder?: string };
}

export interface FloatingElement {
  key: string;
  label: string;
  image_url: string | null;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  brand_phrase: string | null;
  brand_highlight: string | null;
  category: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  theme: BusinessTheme;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  is_open: boolean;
  is_active: boolean;
  opening_hours: OpeningHours;
  avg_prep_minutes: number;
  min_order: number;
  payment_info: PaymentInfo;
  accepted_payment_methods: PaymentMethod[];
  rating: number;
  rating_count: number;
  sort_order: number;
}

export interface Category {
  id: string;
  business_id: string;
  name: string;
  sort_order: number;
}

export interface Product {
  id: string;
  business_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  product_type: string | null;
  price: number;
  image_url: string | null;
  image_cutout_url: string | null;
  floating_elements: FloatingElement[];
  bg_color: string;
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
  image_prompt: string | null;
  image_status: ImageStatus;
}

export interface ProductOption {
  id: string;
  product_id: string;
  group_name: string;
  name: string;
  extra_price: number;
  is_required: boolean;
  max_select: number;
  sort_order: number;
}

export interface Zone {
  id: string;
  name: string;
  delivery_fee: number;
  eta_minutes: number;
  is_active: boolean;
  sort_order: number;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  business_id: string | null;
  avatar_url: string | null;
}

/** Negocio con su menú completo (lo que consume la tienda pública) */
export interface BusinessWithMenu extends Business {
  categories: (Category & { products: (Product & { options: ProductOption[] })[] })[];
}
