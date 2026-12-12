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

export async function placeOrder(input: CheckoutInput, demo: DemoContext): Promise<PlacedOrder> {
  if (!isSupabaseConfigured) return demoPlaceOrder(input, demo);
  const supabase = getSupabaseBrowserClient();

  let proofPath: string | null = null;
  const proof = input.payment.proof;
  if (proof && PROOF_METHODS.includes(input.payment.method)) {
    proofPath = `${input.businessId}/${crypto.randomUUID()}.${EXT[proof.type] ?? "jpg"}`;
    const { error } = await supabase.storage.from("payment-proofs").upload(proofPath, proof, { contentType: proof.type });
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
