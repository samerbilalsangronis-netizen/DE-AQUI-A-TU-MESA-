/**
 * SQL de UN negocio para pegar en el SQL Editor de Supabase, sin tocar a los demás.
 *   npm run sql:negocio -- <slug>        → supabase/sql-web/negocios/<slug>.sql
 *
 * - Si el negocio NO existe en la base: lo crea completo (datos, categorías, productos, extras).
 * - Si YA existe: solo actualiza lo visual que prepara el equipo (marca, colores, fotos,
 *   ingredientes flotantes, fondo). NUNCA toca lo que el dueño maneja desde su panel:
 *   teléfono, dirección, horario, datos de pago, precios, nombres, disponibilidad,
 *   ni crea de nuevo productos o categorías que haya borrado.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { demoBusinesses } from "../src/lib/data/seed-adapter";

const slug = process.argv[2];
const all = demoBusinesses();
const b = all.find((x) => x.slug === slug);
if (!b) {
  console.error(`Uso: npm run sql:negocio -- <slug>\nNegocios: ${all.map((x) => x.slug).join(", ")}`);
  process.exit(1);
}

const q = (v: unknown): string => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

const create: string[] = [];
const visual: string[] = [];

create.push(
  `insert into public.businesses (id, slug, name, tagline, brand_phrase, brand_highlight, category, description, theme, logo_url, phone, whatsapp, address, is_open, opening_hours, avg_prep_minutes, min_order, payment_info, accepted_payment_methods, sort_order) values (` +
    [
      q(b.id), q(b.slug), q(b.name), q(b.tagline), q(b.brand_phrase), q(b.brand_highlight), q(b.category),
      q(b.description), j(b.theme), q(b.logo_url), q(b.phone), q(b.whatsapp), q(b.address), q(b.is_open),
      j(b.opening_hours), b.avg_prep_minutes, b.min_order, j(b.payment_info),
      `array[${b.accepted_payment_methods.map(q).join(", ")}]::public.payment_method[]`, b.sort_order,
    ].join(", ") +
    `);`,
);
visual.push(
  `update public.businesses set tagline = ${q(b.tagline)}, brand_phrase = ${q(b.brand_phrase)}, brand_highlight = ${q(b.brand_highlight)}, ` +
    `category = ${q(b.category)}, description = ${q(b.description)}, theme = ${j(b.theme)}, logo_url = coalesce(logo_url, ${q(b.logo_url)}) where id = ${q(b.id)};`,
);

let products = 0;
for (const c of b.categories) {
  create.push(`insert into public.categories (id, business_id, name, sort_order) values (${q(c.id)}, ${q(b.id)}, ${q(c.name)}, ${c.sort_order});`);
  for (const p of c.products) {
    products++;
    create.push(
      `insert into public.products (id, business_id, category_id, name, slug, description, product_type, price, image_url, image_cutout_url, floating_elements, bg_color, is_featured, is_available, sort_order, image_prompt, image_status) values (` +
        [
          q(p.id), q(b.id), q(c.id), q(p.name), q(p.slug), q(p.description), q(p.product_type), p.price,
          q(p.image_url), q(p.image_cutout_url), j(p.floating_elements), q(p.bg_color), q(p.is_featured),
          q(p.is_available), p.sort_order, q(p.image_prompt), q(p.image_status),
        ].join(", ") +
        `);`,
    );
    visual.push(
      `update public.products set product_type = ${q(p.product_type)}, floating_elements = ${j(p.floating_elements)}, bg_color = ${q(p.bg_color)}, ` +
        `image_prompt = ${q(p.image_prompt)}, image_status = ${q(p.image_status)}, ` +
        `image_url = coalesce(${q(p.image_url)}, image_url), image_cutout_url = coalesce(${q(p.image_cutout_url)}, image_cutout_url) ` +
        `where id = ${q(p.id)};`,
    );
    for (const o of p.options) {
      create.push(
        `insert into public.product_options (id, product_id, group_name, name, extra_price, is_required, max_select, sort_order) values (${q(o.id)}, ${q(p.id)}, ${q(o.group_name)}, ${q(o.name)}, ${o.extra_price}, ${q(o.is_required)}, ${o.max_select}, ${o.sort_order});`,
      );
    }
  }
}

const body = (xs: string[]) => xs.map((l) => "    " + l).join("\n");
const sql = `-- ${b.name} (${b.slug}) · ${products} productos
-- Generado con "npm run sql:negocio -- ${b.slug}" (no editar a mano).
-- Pégalo en Supabase → SQL Editor → Run. Se puede ejecutar varias veces.
--  · Si el negocio no existe: lo crea con su menú completo.
--  · Si ya existe: solo actualiza marca, colores y fotos. No toca precios, horarios,
--    datos de pago ni nada que el dueño haya cambiado en su panel.
do $do$
begin
  if not exists (select 1 from public.businesses where id = ${q(b.id)}) then
    if exists (select 1 from public.businesses where slug = ${q(b.slug)}) then
      raise exception 'Ya hay otro negocio con la dirección /${b.slug}';
    end if;
${body(create)}
    raise notice '✔ ${b.name.replace(/'/g, "''")}: creado';
  else
${body(visual)}
    raise notice '✔ ${b.name.replace(/'/g, "''")}: fotos y marca actualizadas';
  end if;
end
$do$;

select b.name as negocio, b.is_active as visible,
       (select count(*) from public.products p where p.business_id = b.id) as productos,
       (select count(*) from public.products p where p.business_id = b.id and p.image_cutout_url is not null) as con_foto
  from public.businesses b where b.id = ${q(b.id)};
`;
mkdirSync("supabase/sql-web/negocios", { recursive: true });
const out = `supabase/sql-web/negocios/${b.slug}.sql`;
writeFileSync(out, sql);
console.log(`✔ ${out} (${products} productos)`);
