/**
 * Cuentas del modo demo (sin Supabase): cada negocio y cada repartidor entra a SU panel con
 * su correo y contraseña, igual que en producción. Son las mismas que crea
 * `npm run db:seed:users` (dueño: <slug>@deaquiatumesa.test, repartidor: repartidorN@…).
 * Solo sirven para probar: con Supabase se usa Auth.
 */
import { SEED_DRIVERS } from "./businesses.seed";

export const DEMO_DOMAIN = "deaquiatumesa.test";
export const DEMO_PASSWORD = "DeAqui2026!";

export type DemoAccount = { kind: "business"; slug: string } | { kind: "driver"; id: string; name: string } | { kind: "admin" };

/** Identifica la cuenta demo si el correo y la contraseña corresponden */
export function matchDemoAccount(email: string, password: string, slugs: string[]): DemoAccount | null {
  const m = email.trim().toLowerCase().match(new RegExp(`^([a-z0-9-]+)@${DEMO_DOMAIN.replace(".", "\\.")}$`));
  if (!m || password !== DEMO_PASSWORD) return null;
  if (m[1] === "admin") return { kind: "admin" };
  const driver = demoDriverAccount(m[1]);
  if (driver) return driver;
  return slugs.includes(m[1]) ? { kind: "business", slug: m[1] } : null;
}

/** "repartidor2" → cuenta del segundo repartidor del seed */
export function demoDriverAccount(id: string): Extract<DemoAccount, { kind: "driver" }> | null {
  const n = id.match(/^repartidor(\d+)$/)?.[1];
  const d = n ? SEED_DRIVERS[Number(n) - 1] : undefined;
  return d ? { kind: "driver", id, name: d.fullName } : null;
}
