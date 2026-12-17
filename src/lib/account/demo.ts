"use client";
/**
 * Cuentas de clientes en modo demo (sin Supabase): todo vive en este navegador.
 * Sirve para probar el flujo completo (registro → cédula → pedido) en la vista previa.
 * La contraseña se guarda como hash SHA-256, nunca en claro.
 */
import type { CustomerAccount, KycMode, KycStatus, SavedAddress, SignUpInput } from "./types";

interface DemoCustomer {
  id: string;
  email: string;
  passHash: string;
  full_name: string;
  phone: string;
  kyc_status: KycStatus;
  id_number: string | null;
  kyc_note: string | null;
  kyc_photo: string | null; // dataURL reducido (solo demo)
  kyc_submitted_at: string | null;
  blocked: boolean;
  blocked_reason: string | null;
  created_at: string;
  addresses: SavedAddress[];
}

const ACCOUNTS = "dam-demo-customers";
const SESSION = "dam-demo-customer-session";
const MODE = "dam-demo-kyc-mode";
export const DEMO_ACCOUNT_EVENT = "dam-demo-account";

function readAll(): Record<string, DemoCustomer> {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS) ?? "{}");
  } catch {
    return {};
  }
}
function writeAll(all: Record<string, DemoCustomer>) {
  localStorage.setItem(ACCOUNTS, JSON.stringify(all));
  window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
}
async function hash(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("dam-demo:" + s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
function current(): DemoCustomer | null {
  const id = localStorage.getItem(SESSION);
  if (!id) return null;
  return Object.values(readAll()).find((c) => c.id === id) ?? null;
}
function update(id: string, patch: Partial<DemoCustomer>) {
  const all = readAll();
  const key = Object.keys(all).find((k) => all[k].id === id);
  if (!key) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  all[key] = { ...all[key], ...patch };
  writeAll(all);
}
function toAccount(c: DemoCustomer): CustomerAccount {
  return {
    id: c.id,
    email: c.email,
    full_name: c.full_name,
    phone: c.phone,
    role: "customer",
    kyc_status: c.kyc_status,
    id_number: c.id_number,
    kyc_note: c.kyc_note,
    blocked: c.blocked,
  };
}

export function demoKycMode(): KycMode {
  return localStorage.getItem(MODE) === "approved" ? "approved" : "upload";
}
export function demoSetKycMode(mode: KycMode) {
  localStorage.setItem(MODE, mode);
  window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
}

export async function demoGetAccount(): Promise<CustomerAccount | null> {
  const c = current();
  return c ? toAccount(c) : null;
}

export async function demoSignUp(input: SignUpInput): Promise<void> {
  const all = readAll();
  const email = input.email.trim().toLowerCase();
  if (all[email]) throw new Error("DAM_EMAIL_TAKEN: Ya hay una cuenta con ese correo. Entra o recupera tu contraseña.");
  const id = crypto.randomUUID();
  all[email] = {
    id,
    email,
    passHash: await hash(input.password),
    full_name: input.full_name.trim(),
    phone: input.phone.trim(),
    kyc_status: "none",
    id_number: null,
    kyc_note: null,
    kyc_photo: null,
    kyc_submitted_at: null,
    blocked: false,
    blocked_reason: null,
    created_at: new Date().toISOString(),
    addresses: [],
  };
  writeAll(all);
  localStorage.setItem(SESSION, id);
  window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
}

export async function demoSignIn(email: string, password: string): Promise<void> {
  const c = readAll()[email.trim().toLowerCase()];
  if (!c || c.passHash !== (await hash(password))) throw new Error("DAM_BAD_LOGIN: Correo o contraseña incorrectos");
  localStorage.setItem(SESSION, c.id);
  window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
}

export async function demoSignOut(): Promise<void> {
  localStorage.removeItem(SESSION);
  window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
}

/** En demo no hay correo: la "recuperación" deja entrar directo a poner la nueva clave. */
export async function demoRequestReset(email: string): Promise<void> {
  const c = readAll()[email.trim().toLowerCase()];
  if (c) {
    localStorage.setItem(SESSION, c.id);
    sessionStorage.setItem("dam-demo-reset", "1");
    window.dispatchEvent(new Event(DEMO_ACCOUNT_EVENT));
  }
}

export async function demoUpdatePassword(password: string): Promise<void> {
  const c = current();
  if (!c) throw new Error("DAM_AUTH_REQUIRED: El enlace venció. Pide uno nuevo.");
  update(c.id, { passHash: await hash(password) });
  sessionStorage.removeItem("dam-demo-reset");
}

export async function demoUpdateProfile(patch: { full_name: string; phone: string }): Promise<void> {
  const c = current();
  if (!c) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  update(c.id, patch);
}

export async function demoSubmitKyc(idNumber: string, photo: Blob): Promise<void> {
  const c = current();
  if (!c) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  if (c.blocked) throw new Error("DAM_ACCOUNT_BLOCKED: Tu cuenta está bloqueada. Escríbenos por WhatsApp.");
  if (c.kyc_status === "verified") throw new Error("DAM_KYC_DONE: Tu cédula ya está verificada");
  if (Object.values(readAll()).some((o) => o.id !== c.id && o.id_number === idNumber))
    throw new Error("DAM_ID_TAKEN: Esa cédula ya está registrada en otra cuenta. Si es tuya, escríbenos por WhatsApp.");
  const kyc_photo = await new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(photo);
  });
  update(c.id, { id_number: idNumber, kyc_status: "pending", kyc_note: null, kyc_photo, kyc_submitted_at: new Date().toISOString() });
}

export async function demoListAddresses(): Promise<SavedAddress[]> {
  return current()?.addresses ?? [];
}
export async function demoSaveAddress(a: Omit<SavedAddress, "id">): Promise<SavedAddress> {
  const c = current();
  if (!c) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  if (c.addresses.length >= 8) throw new Error("DAM_TOO_MANY_ADDRESSES: Puedes guardar hasta 8 direcciones");
  const saved = { ...a, id: crypto.randomUUID() };
  update(c.id, { addresses: [saved, ...c.addresses] });
  return saved;
}
export async function demoDeleteAddress(id: string): Promise<void> {
  const c = current();
  if (!c) return;
  update(c.id, { addresses: c.addresses.filter((a) => a.id !== id) });
}

// --- Admin (demo) ---------------------------------------------------------------
export interface DemoCustomerRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  id_number: string | null;
  kyc_status: KycStatus;
  kyc_note: string | null;
  kyc_photo: string | null;
  kyc_submitted_at: string | null;
  blocked: boolean;
  blocked_reason: string | null;
  created_at: string;
}
export function demoListCustomers(): DemoCustomerRow[] {
  return Object.values(readAll()).map((c) => ({
    id: c.id,
    email: c.email,
    full_name: c.full_name,
    phone: c.phone,
    id_number: c.id_number,
    kyc_status: c.kyc_status,
    kyc_note: c.kyc_note,
    kyc_photo: c.kyc_photo,
    kyc_submitted_at: c.kyc_submitted_at,
    blocked: c.blocked,
    blocked_reason: c.blocked_reason,
    created_at: c.created_at,
  }));
}
export function demoReviewKyc(id: string, approve: boolean, note?: string) {
  update(id, { kyc_status: approve ? "verified" : "rejected", kyc_note: note?.trim() || null });
}
export function demoSetBlocked(id: string, blocked: boolean, reason?: string) {
  update(id, { blocked, blocked_reason: blocked ? reason?.trim() || null : null });
}
export async function demoSetTempPassword(id: string, password: string) {
  update(id, { passHash: await hash(password) });
}
