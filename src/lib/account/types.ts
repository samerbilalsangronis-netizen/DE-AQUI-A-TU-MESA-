import type { UserRole } from "@/types/domain";

export type KycStatus = "none" | "pending" | "verified" | "rejected";
export type KycMode = "upload" | "approved";

/** Cuenta del cliente con sesión (lo que necesitan el checkout y el perfil) */
export interface CustomerAccount {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  kyc_status: KycStatus;
  id_number: string | null;
  kyc_note: string | null;
  blocked: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  address_reference: string | null;
  zone_id: string | null;
}

export interface SignUpInput {
  full_name: string;
  phone: string;
  email: string;
  password: string;
  captchaToken?: string;
}

/** ¿Puede hacer pedidos? (el servidor lo vuelve a comprobar en place_order) */
export function canOrder(a: CustomerAccount | null, mode: KycMode): boolean {
  if (!a || a.blocked) return false;
  if (a.role === "admin") return true;
  if (mode === "approved") return a.kyc_status === "verified";
  return a.kyc_status === "pending" || a.kyc_status === "verified";
}

export const KYC_LABEL: Record<KycStatus, string> = {
  none: "Sin cédula",
  pending: "En revisión",
  verified: "Verificada",
  rejected: "Rechazada",
};

/** V-12.345.678 → V12345678 (igual que normalize_id_number en la base de datos) */
export function normalizeIdNumber(raw: string): string | null {
  const s = raw.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  if (/^[VE][0-9]{6,9}$/.test(s)) return s;
  const digits = raw.replace(/\D/g, "");
  if (/^[0-9]{6,9}$/.test(digits)) return "V" + digits;
  return null;
}

export function formatIdNumber(id: string | null): string {
  if (!id) return "";
  const n = id.slice(1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${id[0]}-${n}`;
}

export const PASSWORD_MIN = 8;
const COMMON = ["12345678", "123456789", "1234567890", "password", "contraseña", "qwertyui", "11111111", "00000000", "87654321", "abcdefgh"];

/** Devuelve el motivo si la contraseña es débil */
export function passwordProblem(pw: string, email?: string): string | null {
  if (pw.length < PASSWORD_MIN) return `Usa al menos ${PASSWORD_MIN} caracteres`;
  if (pw.length > 72) return "Máximo 72 caracteres";
  if (COMMON.includes(pw.toLowerCase())) return "Esa contraseña es muy común";
  if (/^(.)\1+$/.test(pw)) return "No repitas el mismo carácter";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Combina letras y números";
  if (email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase()) && email.split("@")[0].length >= 4)
    return "No uses tu correo en la contraseña";
  return null;
}
