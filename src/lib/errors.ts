/**
 * Traduce los errores de la base de datos (RAISE EXCEPTION 'DAM_<CODIGO>: ...')
 * a mensajes para el usuario.
 */
const FALLBACKS: Record<string, string> = {
  DAM_ORDER_TAKEN: "Este pedido ya fue tomado",
  DAM_BUSINESS_CLOSED: "El negocio está cerrado en este momento",
  DAM_FORBIDDEN: "No tienes permiso para hacer esto",
  DAM_EMPTY_CART: "Tu carrito está vacío",
};

export interface AppError {
  code: string;
  message: string;
}

export function parseDbError(error: unknown): AppError {
  const raw =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message: unknown }).message)
      : String(error);
  const match = raw.match(/(DAM_[A-Z_]+):\s*(.*)/);
  if (match) {
    return { code: match[1], message: match[2] || FALLBACKS[match[1]] || "Ocurrió un error" };
  }
  if (/fetch|network|Failed to fetch/i.test(raw)) {
    return { code: "NETWORK", message: "Sin conexión. Revisa tu internet e inténtalo de nuevo." };
  }
  return { code: "UNKNOWN", message: "Ocurrió un error inesperado. Inténtalo de nuevo." };
}
