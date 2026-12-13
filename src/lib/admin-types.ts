import type { BusinessTheme, Zone } from "@/types/domain";

export interface AdminBusiness {
  id: string;
  slug: string;
  name: string;
  category: string;
  logo_url: string | null;
  theme: BusinessTheme;
  is_active: boolean;
  is_open: boolean;
  phone: string | null;
  commission_percent: number;
  monthly_fee: number;
  sort_order: number;
  rating: number;
  rating_count: number;
}

export interface AdminDriver {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  vehicle: string | null;
  plate: string | null;
  is_active: boolean;
  is_online: boolean;
  last_seen_at: string | null;
}

export interface PlatformSettings {
  dispatch_on: "accepted" | "ready_for_pickup";
  dispatch_timeout_minutes: number;
  driver_fee_percent: number;
  support_phone: string | null;
  exchange_rates: { usd?: number; bs?: number };
}

export interface AdminDirectory {
  businesses: AdminBusiness[];
  drivers: AdminDriver[];
  zones: Zone[];
  settings: PlatformSettings;
}


export interface AdminAccount {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: "business_owner" | "business_staff" | "driver" | "admin";
  business_id: string | null;
}
