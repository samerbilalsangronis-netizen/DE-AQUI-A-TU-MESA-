import { z } from "zod";
import { PAYMENT_METHODS } from "@/types/domain";

/** Validación del formulario de checkout (los mensajes son los que ve el cliente) */
export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "Escribe tu nombre"),
    phone: z
      .string()
      .trim()
      .refine((v) => v.replace(/\D/g, "").length >= 10, "Escribe un teléfono de 11 dígitos (ej. 0414 123 4567)"),
    address: z.string().trim().min(6, "Escribe tu dirección"),
    address_reference: z.string().trim().max(300).optional(),
    zone_id: z.string().min(1, "Elige tu zona"),
    method: z.enum(PAYMENT_METHODS, { message: "Elige cómo vas a pagar" }),
    hasProof: z.boolean(),
    cash_change_for: z.string().optional(),
    notes: z.string().trim().max(500).optional(),
    total: z.number(),
  })
  .superRefine((v, ctx) => {
    if (["pago_movil", "zelle", "binance"].includes(v.method) && !v.hasProof) {
      ctx.addIssue({ code: "custom", path: ["hasProof"], message: "Adjunta la captura del comprobante" });
    }
    if (v.cash_change_for) {
      const n = Number(v.cash_change_for.replace(/\D/g, ""));
      if (v.method === "efectivo_cop" && n > 0 && n < v.total) {
        ctx.addIssue({ code: "custom", path: ["cash_change_for"], message: "Debe ser igual o mayor al total" });
      }
    }
  });

export type CheckoutForm = z.input<typeof checkoutSchema>;
