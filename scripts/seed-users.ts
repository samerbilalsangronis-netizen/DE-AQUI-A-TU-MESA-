/**
 * Crea los usuarios de prueba en Supabase Auth y les asigna rol:
 *   - 1 admin
 *   - 1 dueño por negocio (+ 1 cocinero para Épico Burger)
 *   - los repartidores de SEED_DRIVERS
 *
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local
 *   npm run db:seed:users
 *
 * Contraseña de todos: la de SEED_USERS_PASSWORD o "DeAqui2026!" por defecto.
 * ⚠️ Cambia las contraseñas antes de producción.
 */
import { createClient } from "@supabase/supabase-js";
import { SEED_BUSINESSES, SEED_DRIVERS } from "../src/config/businesses.seed";
import { businessId } from "../src/lib/data/seed-adapter";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("✖ Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY (usa .env.local)");
  process.exit(1);
}
const password = process.env.SEED_USERS_PASSWORD ?? "DeAqui2026!";
const domain = process.env.SEED_USERS_DOMAIN ?? "deaquiatumesa.test";
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

type Role = "admin" | "business_owner" | "business_staff" | "driver";
interface SeedUser {
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  businessId?: string;
  driver?: { vehicle: string; plate: string };
}

const users: SeedUser[] = [
  { email: `admin@${domain}`, fullName: "Administrador", phone: "+58 414-000-0000", role: "admin" },
  ...SEED_BUSINESSES.map((b) => ({
    email: `${b.slug}@${domain}`,
    fullName: `Dueño ${b.name}`,
    phone: b.phone,
    role: "business_owner" as const,
    businessId: businessId(b.slug),
  })),
  {
    email: `cocina.epico-burger@${domain}`,
    fullName: "Cocina Épico Burger",
    phone: "+58 414-000-0010",
    role: "business_staff",
    businessId: businessId("epico-burger"),
  },
  ...SEED_DRIVERS.map((d, i) => ({
    email: `repartidor${i + 1}@${domain}`,
    fullName: d.fullName,
    phone: d.phone,
    role: "driver" as const,
    driver: { vehicle: d.vehicle, plate: d.plate },
  })),
];

async function findUserId(email: string): Promise<string | null> {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email === email);
    if (hit) return hit.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function main() {
  for (const u of users) {
    let id = await findUserId(u.email);
    if (!id) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password,
        email_confirm: true,
        user_metadata: { full_name: u.fullName, phone: u.phone },
      });
      if (error) throw error;
      id = data.user.id;
    }
    const { error: pErr } = await supabase
      .from("profiles")
      .upsert({ id, full_name: u.fullName, phone: u.phone, role: u.role, business_id: u.businessId ?? null });
    if (pErr) throw pErr;
    if (u.driver) {
      const { error: dErr } = await supabase.from("drivers").upsert({ id, ...u.driver });
      if (dErr) throw dErr;
    }
    console.log(`✔ ${u.role.padEnd(15)} ${u.email}`);
  }
  console.log(`\nContraseña de todos: ${password}`);
}

main().catch((e) => {
  console.error("✖", e.message ?? e);
  process.exit(1);
});
