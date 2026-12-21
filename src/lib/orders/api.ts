"use client";
/**
 * Pedidos desde el navegador del cliente.
 * Con Supabase: comprobante al bucket privado `payment-proofs/<negocio>/<uuid>` y RPCs
 * place_order / get_order_tracking / submit_review (validan todo del lado del servidor).
 * Sin Supabase (vista previa): modo demo en este teléfono (./demo.ts).
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { demoPlaceOrder, demoSubmitReview, demoTracking } from "./demo";
import type { CheckoutInput, DemoContext, OrderTracking, PlacedOrder } from "./types";
import { PROOF_METHODS } from "./types";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "application/pdf": "pdf",
};
export const PROOF_ACCEPT = Object.keys(EXT).join(",");
export const PROOF_MAX_BYTES = 8 * 1024 * 1024;

/**
 * Reduce la captura del pago (máx. 1600 px, JPEG): pasa de 1–3 MB a ~150 KB y sigue
 * siendo legible. Si el navegador no puede leerla (p. ej. HEIC fuera de Safari) o es
 * un PDF, se sube tal cual.
 */
async function shrinkProof(file: File): Promise<{ blob: Blob; type: string }> {
  if (!file.type.startsWith("image/")) return { blob: file, type: file.type };
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.8));
    if (blob && blob.size < file.size) return { blob, type: "image/jpeg" };
  } catch {
    // se sube el original
  }
  return { blob: file, type: file.type };
}

export async function placeOrder(input: CheckoutInput, demo: DemoContext): Promise<PlacedOrder> {
  if (!isSupabaseConfigured) return demoPlaceOrder(input, demo);
  const supabase = getSupabaseBrowserClient();

  let proofPath: string | null = null;
  const proof = input.payment.proof;
  if (proof && PROOF_METHODS.includes(input.payment.method)) {
    const small = await shrinkProof(proof);
    proofPath = `${input.businessId}/${crypto.randomUUID()}.${EXT[small.type] ?? "jpg"}`;
    const { error } = await supabase.storage.from("payment-proofs").upload(proofPath, small.blob, { contentType: small.type });
    if (error) throw new Error("DAM_PROOF_UPLOAD: No se pudo subir el comprobante. Inténtalo de nuevo.");
  }

  const { data, error } = await supabase.rpc("place_order", {
    p_business_id: input.businessId,
    p_customer: input.customer,
    p_payment: {
      method: input.payment.method,
      proof_url: proofPath,
      cash_change_for: input.payment.cash_change_for ?? null,
    },
    p_items: input.items,
    p_notes: input.notes ?? null,
  });
  if (error) throw error;
  const o = data as PlacedOrder;
  return { ...o, subtotal: Number(o.subtotal), delivery_fee: Number(o.delivery_fee), total: Number(o.total) };
}

export async function fetchTracking(code: string, token: string | null): Promise<OrderTracking | null> {
  if (!isSupabaseConfigured) return demoTracking(code, token);
  const { data, error } = await getSupabaseBrowserClient().rpc("get_order_tracking", { p_code: code, p_token: token });
  if (error) throw error;
  if (!data) return null;
  const t = data as OrderTracking;
  return {
    ...t,
    subtotal: Number(t.subtotal),
    delivery_fee: Number(t.delivery_fee),
    total: Number(t.total),
    items: t.items.map((i) => ({ ...i, unit_price: Number(i.unit_price) })),
  };
}

export async function submitReview(code: string, token: string, business: number, driver?: number, comment?: string) {
  if (!isSupabaseConfigured) return demoSubmitReview(code, token, business, driver, comment);
  const { error } = await getSupabaseBrowserClient().rpc("submit_review", {
    p_code: code,
    p_token: token,
    p_business_rating: business,
    p_driver_rating: driver ?? null,
    p_comment: comment ?? null,
  });
  if (error) throw error;
}
