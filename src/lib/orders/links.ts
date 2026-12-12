/** Enlace de seguimiento: el token va en la URL para poder abrirlo desde otro teléfono */
export const trackingHref = (code: string, token: string) => `/pedido/${encodeURIComponent(code)}?t=${encodeURIComponent(token)}`;
