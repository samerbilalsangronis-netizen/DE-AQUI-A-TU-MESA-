/**
 * Genera supabase/sql-web/: los SQL para pegar en el SQL Editor de Supabase (sin CLI).
 *   npm run sql:web
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { SEED_BUSINESSES, SEED_DRIVERS } from "../src/config/businesses.seed";

const OUT = "supabase/sql-web";
mkdirSync(OUT, { recursive: true });
const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
const migrations = readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort();

// 0 — revisar qué hay
writeFileSync(
  `${OUT}/0-revisar.sql`,
  `-- PASO 0 · ¿Qué tiene ya tu base? Pega esto en SQL Editor → Run. No cambia nada.
select paso, hecho from (values
  (1, '20261211 esquema (tablas)',          to_regclass('public.orders') is not null),
  (2, '20261211 funciones (place_order…)',   exists (select 1 from pg_proc where proname = 'place_order')),
  (3, '20261211 seguridad RLS',              exists (select 1 from pg_policies where policyname = 'orders_read_business')),
  (4, '20261211 storage (buckets)',          exists (select 1 from storage.buckets where id = 'delivery-photos')),
  (5, '20261212 cocina solo marca agotado',  exists (select 1 from pg_trigger where tgname = 'products_staff_guard')),
  (6, '20261213 repartidor devuelve pedido', exists (select 1 from pg_proc where proname = 'release_order_as_driver')),
  (7, '20261214 avisos push',                to_regclass('public.push_outbox') is not null),
  (8, 'datos de los negocios (seed)',        case when to_regclass('public.businesses') is not null
                                               then (xpath('/row/c/text()', query_to_xml('select count(*) as c from public.businesses', false, true, '')))[1]::text::int > 0
                                               else false end),
  (9, '20261215 permisos de tablas (API)',   has_table_privilege('anon', 'public.businesses', 'select')),
  (10, '20261217 cuentas de clientes (KYC)', to_regclass('public.customer_addresses') is not null),
  (11, '20261221 limpieza semanal de imágenes', exists (select 1 from pg_proc where proname = 'image_cleanup_candidates'))
) as t(n, paso, hecho) order by n;
`,
);

// 1 — esquema completo (base nueva)
writeFileSync(
  `${OUT}/1-esquema-completo.sql`,
  `-- PASO 1 · Esquema completo (SOLO en una base nueva, vacía).
-- Si el PASO 0 dice que ya tienes algunas partes, NO uses este archivo: ejecuta solo los
-- archivos de supabase/migrations que falten, en orden.
-- Generado por "npm run sql:web" a partir de supabase/migrations (no editar a mano).
` + migrations.map((f) => `\n-- ===================== ${f} =====================\n` + readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n"),
);

// 2 — datos (es el seed, se puede repetir)
writeFileSync(
  `${OUT}/2-datos-negocios.sql`,
  `-- PASO 2 · Negocios, zonas y menús de TODOS los negocios. SOLO para la primera carga.\n-- ⚠ Si lo repites, PISA lo que los dueños cambiaron en su panel (precios, horarios, pagos…).\n-- Para agregar o actualizar UN negocio usa supabase/sql-web/negocios/<negocio>.sql (npm run sql:negocio -- <slug>).\n` +
    readFileSync("supabase/seed.sql", "utf8"),
);

// 3 — roles de las cuentas creadas en Authentication
const rows = [
  `    ('admin@deaquiatumesa.test', 'admin', null, 'Administrador', null, null, null)`,
  ...SEED_BUSINESSES.map((b) => `    (${q(`${b.slug}@deaquiatumesa.test`)}, 'business_owner', ${q(b.slug)}, ${q(`Dueño ${b.name}`)}, ${q(b.phone)}, null, null)`),
  `    ('cocina.epico-burger@deaquiatumesa.test', 'business_staff', 'epico-burger', 'Cocina Épico Burger', null, null, null)`,
  ...SEED_DRIVERS.map((d, i) => `    (${q(`repartidor${i + 1}@deaquiatumesa.test`)}, 'driver', null, ${q(d.fullName)}, ${q(d.phone)}, ${q(d.vehicle)}, ${q(d.plate)})`),
];
writeFileSync(
  `${OUT}/3-roles-de-usuarios.sql`,
  `-- PASO 3 · Dar a cada cuenta su rol y su negocio.
-- 1) Crea cada cuenta en Authentication → Users → Add user → Create new user
--    (correo + contraseña, marca "Auto Confirm User").
-- 2) Cambia aquí los correos por los REALES de cada negocio/repartidor y borra las filas que no uses.
-- 3) Run. Se puede repetir: si agregas una cuenta nueva, vuelve a ejecutarlo.
-- Roles: admin | business_owner (dueño) | business_staff (cocina) | driver (repartidor)
with cuentas(email, rol, negocio, nombre, telefono, vehiculo, placa) as (values
${rows.join(",\n")}
),
listas as (
  select u.id, c.*, b.id as business_id
    from cuentas c
    join auth.users u on lower(u.email) = lower(c.email)
    left join public.businesses b on b.slug = c.negocio
),
perfiles as (
  update public.profiles p
     set role = l.rol::public.user_role,
         business_id = case when l.rol in ('business_owner', 'business_staff') then l.business_id end,
         full_name = coalesce(l.nombre, p.full_name),
         phone = coalesce(l.telefono, p.phone)
    from listas l
   where p.id = l.id
  returning p.id
),
repartidores as (
  insert into public.drivers (id, vehicle, plate)
  select id, vehiculo, placa from listas where rol = 'driver'
  on conflict (id) do update set vehicle = excluded.vehicle, plate = excluded.plate
  returning id
)
select c.email, c.rol, c.negocio,
       case when u.id is null then '✖ falta crear la cuenta en Authentication'
            when c.negocio is not null and not exists (select 1 from public.businesses b where b.slug = c.negocio) then '✖ el negocio no existe'
            else '✔ listo' end as estado
  from cuentas c left join auth.users u on lower(u.email) = lower(c.email)
 order by c.rol, c.email;
`,
);

// 4 — activar los avisos
writeFileSync(
  `${OUT}/4-activar-avisos.sql`,
  `-- PASO 4 · Conectar la base con la función de avisos (después de crear la función send-push).
-- Antes: Database → Extensions → activa pg_net y pg_cron.
-- Cambia los 2 valores entre comillas y Run. Se puede repetir.
do $$
declare
  v_url    text := 'https://TU-PROYECTO.supabase.co/functions/v1/send-push'; -- Settings → API → Project URL + /functions/v1/send-push
  v_secret text := 'PEGA-AQUI-EL-SECRETO-DE-LA-FUNCION';                      -- el mismo PUSH_WEBHOOK_SECRET de Edge Functions → Secrets
  v_id     uuid;
begin
  if v_url like '%TU-PROYECTO%' or v_secret like 'PEGA-AQUI%' then
    raise exception 'Cambia la URL y el secreto antes de ejecutar';
  end if;
  select id into v_id from vault.secrets where name = 'push_function_url';
  if v_id is null then perform vault.create_secret(v_url, 'push_function_url');
  else perform vault.update_secret(v_id, v_url); end if;
  select id into v_id from vault.secrets where name = 'push_webhook_secret';
  if v_id is null then perform vault.create_secret(v_secret, 'push_webhook_secret');
  else perform vault.update_secret(v_id, v_secret); end if;
end $$;

-- Cada minuto: reenvío de pedidos sin repartidor y reintentos de avisos
select cron.unschedule('dam-push-tick') where exists (select 1 from cron.job where jobname = 'dam-push-tick');
select cron.schedule('dam-push-tick', '* * * * *', 'select public.push_tick()');

-- Comprobación: las 3 filas deben decir true
select 'secreto url' as que, exists (select 1 from vault.secrets where name = 'push_function_url') as ok
union all select 'secreto función', exists (select 1 from vault.secrets where name = 'push_webhook_secret')
union all select 'cron cada minuto', exists (select 1 from cron.job where jobname = 'dam-push-tick');
`,
);
// 5 — permisos de tablas (proyectos creados ya con el esquema de antes de esta migración)
writeFileSync(
  `${OUT}/5-permisos-tablas.sql`,
  `-- PASO 5 · Permisos de tablas para la API. Arregla "permission denied for table businesses".
-- Se puede ejecutar varias veces. (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
` + readFileSync("supabase/migrations/20261215000001_api_grants.sql", "utf8") +
    `
-- Debe salir true en las dos
select has_table_privilege('anon', 'public.businesses', 'select') as catalogo_publico,
       has_table_privilege('authenticated', 'public.orders', 'select') as pedidos_con_rls;
`,
);
// 6 — cuentas de clientes (Fase 8)
writeFileSync(
  `${OUT}/6-cuentas-clientes.sql`,
  `-- PASO 6 · Cuentas de clientes (Fase 8): para pedir hace falta cuenta + foto de la cédula.
-- Se puede ejecutar varias veces. (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
-- ⚠ Desde que lo ejecutes, nadie puede pedir sin cuenta: publica antes la versión nueva de la web.
` + readFileSync("supabase/migrations/20261217000001_customer_accounts.sql", "utf8") +
    `
-- Comprobación: las 4 deben salir true
select to_regclass('public.customer_addresses') is not null as direcciones,
       exists (select 1 from storage.buckets where id = 'kyc-documents' and not public) as bucket_cedulas_privado,
       not has_function_privilege('anon', 'public.place_order(uuid, jsonb, jsonb, jsonb, text)', 'execute') as sin_sesion_no_pide,
       exists (select 1 from pg_proc where proname = '_place_order_core') as precios_en_servidor;
`,
);
// 8 — limpieza semanal de imágenes (el 7 borra los negocios de prueba y se escribe a mano)
writeFileSync(
  `${OUT}/8-limpieza-imagenes.sql`,
  `-- PASO 8 · Limpieza semanal de imágenes: comprobantes de pago y cédulas ya revisadas
-- con más de 7 días. La ejecuta la web cada lunes (Vercel Cron). Se puede ejecutar varias veces.
-- (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
` + readFileSync("supabase/migrations/20261221000001_image_cleanup.sql", "utf8") +
    `
-- Comprobación: debe salir true
select exists (select 1 from pg_proc where proname = 'image_cleanup_candidates')
   and exists (select 1 from pg_proc where proname = 'image_cleanup_finish') as limpieza_lista;
`,
);
console.log(`✔ ${OUT}/ (0 a 6 y 8)`);
