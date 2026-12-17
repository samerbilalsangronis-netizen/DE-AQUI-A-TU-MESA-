"use client";
/**
 * Cuentas de clientes desde el navegador.
 * Con Supabase: Supabase Auth (correo + contraseña, captcha opcional) y las RPC de la
 * migración 20261217000001 (submit_kyc, claim_orders). Sin Supabase: ./demo.ts.
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import * as demo from "./demo";
import type { CustomerAccount, KycMode, SavedAddress, SignUpInput } from "./types";

/** Traduce los errores de Supabase Auth a mensajes claros */
function authError(e: { message?: string; status?: number; code?: string } | null): Error {
  const m = (e?.message ?? "").toLowerCase();
  const code = e?.code ?? "";
  if (code === "email_not_confirmed" || m.includes("email not confirmed"))
    return new Error("DAM_EMAIL_NOT_CONFIRMED: Confirma tu correo: te enviamos un enlace al registrarte.");
  if (code === "invalid_credentials" || m.includes("invalid login"))
    return new Error("DAM_BAD_LOGIN: Correo o contraseña incorrectos");
  if (code === "user_already_exists" || m.includes("already registered"))
    return new Error("DAM_EMAIL_TAKEN: Ya hay una cuenta con ese correo. Entra o recupera tu contraseña.");
  if (code === "weak_password" || m.includes("password should"))
    return new Error("DAM_WEAK_PASSWORD: La contraseña es muy débil. Usa al menos 8 caracteres con letras y números.");
  if (code === "same_password") return new Error("DAM_SAME_PASSWORD: La nueva contraseña debe ser distinta a la anterior.");
  if (m.includes("captcha")) return new Error("DAM_CAPTCHA: No pudimos comprobar que no eres un robot. Inténtalo de nuevo.");
  if (e?.status === 429 || m.includes("rate limit"))
    return new Error("DAM_RATE_LIMIT: Demasiados intentos. Espera unos minutos y vuelve a probar.");
  if (m.includes("fetch") || m.includes("network")) return new Error("Failed to fetch");
  return new Error("DAM_AUTH: " + (e?.message || "No se pudo completar. Inténtalo de nuevo."));
}

const origin = () => (typeof window !== "undefined" ? window.location.origin : "");

export async function getAccount(): Promise<CustomerAccount | null> {
  if (!isSupabaseConfigured) return demo.demoGetAccount();
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, kyc_status, id_number, kyc_note, blocked_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    email: user.email ?? "",
    full_name: data.full_name ?? "",
    phone: data.phone ?? "",
    role: data.role,
    kyc_status: data.kyc_status ?? "none",
    id_number: data.id_number ?? null,
    kyc_note: data.kyc_note ?? null,
    blocked: Boolean(data.blocked_at),
  };
}

export async function getKycMode(): Promise<KycMode> {
  if (!isSupabaseConfigured) return demo.demoKycMode();
  const { data } = await getSupabaseBrowserClient().from("app_settings").select("kyc_mode").maybeSingle();
  return data?.kyc_mode === "approved" ? "approved" : "upload";
}

/** Crea la cuenta. needsConfirmation = hay que confirmar el correo antes de entrar. */
export async function signUp(input: SignUpInput): Promise<{ needsConfirmation: boolean }> {
  if (!isSupabaseConfigured) {
    await demo.demoSignUp(input);
    return { needsConfirmation: false };
  }
  const { data, error } = await getSupabaseBrowserClient().auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: { full_name: input.full_name.trim(), phone: input.phone.trim() },
      emailRedirectTo: `${origin()}/auth/confirm?next=/cuenta/verificar`,
      captchaToken: input.captchaToken,
    },
  });
  if (error) throw authError(error);
  return { needsConfirmation: !data.session };
}

export async function signIn(email: string, password: string, captchaToken?: string): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoSignIn(email, password);
  const { error } = await getSupabaseBrowserClient().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
    options: { captchaToken },
  });
  if (error) throw authError(error);
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoSignOut();
  await getSupabaseBrowserClient().auth.signOut();
}

export async function resendConfirmation(email: string, captchaToken?: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await getSupabaseBrowserClient().auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${origin()}/auth/confirm?next=/cuenta/verificar`, captchaToken },
  });
  if (error) throw authError(error);
}

/** Envía el enlace para cambiar la contraseña. No revela si el correo existe. */
export async function requestPasswordReset(email: string, captchaToken?: string): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoRequestReset(email);
  const { error } = await getSupabaseBrowserClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${origin()}/auth/confirm?next=/nueva-clave`,
    captchaToken,
  });
  // Por privacidad, "usuario no existe" se trata como éxito; solo mostramos captcha / límite / red.
  if (error && (error.status === 429 || /captcha|rate|fetch|network/i.test(error.message))) throw authError(error);
}

export async function updatePassword(password: string): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoUpdatePassword(password);
  const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
  if (error) throw authError(error);
}

export async function updateProfile(patch: { full_name: string; phone: string }): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoUpdateProfile(patch);
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: patch.full_name.trim(), phone: patch.phone.trim() })
    .eq("id", user.id);
  if (error) throw error;
}

/**
 * Reduce la foto (máx. 1600 px, JPEG): pesa menos, sube rápido con mala señal y
 * se descartan los metadatos (ubicación GPS, modelo del teléfono…).
 */
export async function compressPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("DAM_INVALID_DOCUMENT: No pudimos leer la foto. Prueba con otra (JPG o PNG).");
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
  if (!blob) throw new Error("DAM_INVALID_DOCUMENT: No pudimos procesar la foto. Prueba con otra.");
  return blob;
}

/** Sube la foto de la cédula (bucket privado) y la envía a revisión */
export async function submitKyc(idNumber: string, file: File): Promise<void> {
  const photo = await compressPhoto(file);
  if (!isSupabaseConfigured) return demo.demoSubmitKyc(idNumber, photo);
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  const path = `${user.id}/${crypto.randomUUID()}.jpg`;
  const up = await supabase.storage.from("kyc-documents").upload(path, photo, { contentType: "image/jpeg" });
  if (up.error) throw new Error("DAM_UPLOAD: No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo.");
  const { error } = await supabase.rpc("submit_kyc", { p_id_number: idNumber, p_document_path: path });
  if (error) throw error;
}

export async function listAddresses(): Promise<SavedAddress[]> {
  if (!isSupabaseConfigured) return demo.demoListAddresses();
  const { data, error } = await getSupabaseBrowserClient()
    .from("customer_addresses")
    .select("id, label, address, address_reference, zone_id")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function saveAddress(a: Omit<SavedAddress, "id">): Promise<SavedAddress> {
  if (!isSupabaseConfigured) return demo.demoSaveAddress(a);
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("DAM_AUTH_REQUIRED: Inicia sesión");
  const { data, error } = await supabase
    .from("customer_addresses")
    .insert({ ...a, profile_id: user.id })
    .select("id, label, address, address_reference, zone_id")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAddress(id: string): Promise<void> {
  if (!isSupabaseConfigured) return demo.demoDeleteAddress(id);
  const { error } = await getSupabaseBrowserClient().from("customer_addresses").delete().eq("id", id);
  if (error) throw error;
}

/** Pasa a la cuenta los pedidos hechos antes en este teléfono (código + token) */
export async function claimOrders(orders: { code: string; token: string }[]): Promise<number> {
  if (!isSupabaseConfigured || orders.length === 0) return 0;
  const { data, error } = await getSupabaseBrowserClient().rpc("claim_orders", { p_orders: orders.slice(0, 50) });
  if (error) return 0;
  return Number(data ?? 0);
}
