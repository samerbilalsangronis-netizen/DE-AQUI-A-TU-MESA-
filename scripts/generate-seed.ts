/**
 * Genera supabase/seed.sql a partir de src/config/businesses.seed.ts.
 * Idempotente: usa ids determinísticos y ON CONFLICT DO UPDATE.
 *   npm run db:seed:sql
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { demoBusinesses, demoZones } from "../src/lib/data/seed-adapter";

const q = (v: unknown): string => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

const lines: string[] = [
  "-- =============================================================================",
  "-- GENERADO por scripts/generate-seed.ts — NO EDITAR A MANO.",
  "-- Fuente: src/config/businesses.seed.ts  →  npm run db:seed:sql",
  "-- =============================================================================",
  "",
  "begin;",
  "",
  "-- Zonas",
];

for (const z of demoZones()) {
  lines.push(
    `insert into public.zones (id, name, delivery_fee, eta_minutes, is_active, sort_order) values (${q(z.id)}, ${q(z.name)}, ${z.delivery_fee}, ${z.eta_minutes}, true, ${z.sort_order})`,
    `  on conflict (id) do update set name = excluded.name, delivery_fee = excluded.delivery_fee, eta_minutes = excluded.eta_minutes, sort_order = excluded.sort_order;`,
  );
}

for (const b of demoBusinesses()) {
  lines.push("", `-- ${b.name}`);
  lines.push(
    `insert into public.businesses (id, slug, name, tagline, brand_phrase, brand_highlight, category, description, theme, logo_url, phone, whatsapp, address, is_open, opening_hours, avg_prep_minutes, min_order, payment_info, accepted_payment_methods, sort_order) values (` +
      [
        q(b.id), q(b.slug), q(b.name), q(b.tagline), q(b.brand_phrase), q(b.brand_highlight), q(b.category),
        q(b.description), j(b.theme), q(b.logo_url), q(b.phone), q(b.whatsapp), q(b.address), q(b.is_open),
        j(b.opening_hours), b.avg_prep_minutes, b.min_order, j(b.payment_info),
        `array[${b.accepted_payment_methods.map(q).join(", ")}]::public.payment_method[]`, b.sort_order,
      ].join(", ") +
      ")",
    `  on conflict (id) do update set name = excluded.name, tagline = excluded.tagline, brand_phrase = excluded.brand_phrase, brand_highlight = excluded.brand_highlight, category = excluded.category, description = excluded.description, theme = excluded.theme, logo_url = coalesce(businesses.logo_url, excluded.logo_url), phone = excluded.phone, whatsapp = excluded.whatsapp, address = excluded.address, opening_hours = excluded.opening_hours, avg_prep_minutes = excluded.avg_prep_minutes, min_order = excluded.min_order, payment_info = excluded.payment_info, sort_order = excluded.sort_order;`,
  );
  for (const c of b.categories) {
    lines.push(
      `insert into public.categories (id, business_id, name, sort_order) values (${q(c.id)}, ${q(b.id)}, ${q(c.name)}, ${c.sort_order})`,
      `  on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order;`,
    );
    for (const p of c.products) {
      lines.push(
        `insert into public.products (id, business_id, category_id, name, slug, description, product_type, price, image_url, image_cutout_url, floating_elements, bg_color, is_featured, is_available, sort_order, image_prompt, image_status) values (` +
          [
            q(p.id), q(b.id), q(c.id), q(p.name), q(p.slug), q(p.description), q(p.product_type), p.price,
            q(p.image_url), q(p.image_cutout_url),
            j(p.floating_elements), q(p.bg_color), q(p.is_featured), q(p.is_available), p.sort_order,
            q(p.image_prompt), q(p.image_status),
          ].join(", ") +
          ")",
        `  on conflict (id) do update set category_id = excluded.category_id, name = excluded.name, description = excluded.description, product_type = excluded.product_type, price = excluded.price, floating_elements = excluded.floating_elements, bg_color = excluded.bg_color, is_featured = excluded.is_featured, sort_order = excluded.sort_order, image_prompt = excluded.image_prompt, image_url = coalesce(excluded.image_url, products.image_url), image_cutout_url = coalesce(excluded.image_cutout_url, products.image_cutout_url), image_status = excluded.image_status;`,
      );
      for (const o of p.options) {
        lines.push(
          `insert into public.product_options (id, product_id, group_name, name, extra_price, is_required, max_select, sort_order) values (${q(o.id)}, ${q(p.id)}, ${q(o.group_name)}, ${q(o.name)}, ${o.extra_price}, ${q(o.is_required)}, ${o.max_select}, ${o.sort_order})`,
          `  on conflict (id) do update set group_name = excluded.group_name, name = excluded.name, extra_price = excluded.extra_price, is_required = excluded.is_required, max_select = excluded.max_select, sort_order = excluded.sort_order;`,
        );
      }
    }
  }
}

lines.push("", "commit;", "");
const out = join(__dirname, "..", "supabase", "seed.sql");
writeFileSync(out, lines.join("\n"));
console.log(`✔ seed.sql generado (${lines.length} líneas) → ${out}`);
