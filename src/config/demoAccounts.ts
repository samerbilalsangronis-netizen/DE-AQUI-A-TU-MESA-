/**
 * Cuentas del modo demo (sin Supabase): cada negocio entra a SU panel con su correo y
 * contraseña, igual que en producción. Son las mismas que crea `npm run db:seed:users`
 * (dueño: <slug>@deaquiatumesa.test). Solo sirven para probar: con Supabase se usa Auth.
 */
export const DEMO_DOMAIN = "deaquiatumesa.test";
export const DEMO_PASSWORD = "DeAqui2026!";

/** Devuelve el slug del negocio si el correo y la contraseña corresponden a una cuenta demo */
export function matchDemoAccount(email: string, password: string, slugs: string[]): string | null {
  const m = email.trim().toLowerCase().match(new RegExp(`^([a-z0-9-]+)@${DEMO_DOMAIN.replace(".", "\\.")}$`));
  if (!m || password !== DEMO_PASSWORD) return null;
  return slugs.includes(m[1]) ? m[1] : null;
}
