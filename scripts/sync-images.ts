/**
 * Conecta las fotos de /materiales con la app (hasta que exista el módulo de imágenes).
 *
 * Busca en materiales/negocios/<slug>/productos/:
 *   1. <Nombre del producto>.png|webp        ← versión final (ChatGPT, ya sin fondo)   [prioridad]
 *   2. recortes-automaticos/<Nombre>.png      ← recorte automático de la foto del menú
 *   3. ingredientes/<Ingrediente>.png         ← ingredientes flotantes (ej. "Tocineta.png")
 * El nombre se compara sin tildes ni mayúsculas ("Nápoles" = "napoles.png").
 *
 * Si la imagen NO tiene transparencia (fondo de color sólido), se le quita el fondo
 * por color tomando como referencia las esquinas.
 *
 * Copia todo optimizado (WebP, máx. 1400 px) a /public/products y genera
 * src/config/images.generated.ts.     →  npm run images
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join, basename } from "node:path";
import sharp from "sharp";
import { SEED_BUSINESSES } from "../src/config/businesses.seed";
import { INGREDIENTS } from "../src/config/ingredients";
import { slugify } from "../src/lib/utils";

const ROOT = join(__dirname, "..");
const PUBLIC = join(ROOT, "public", "products");
const IMG = /\.(png|webp|jpe?g)$/i;

const list = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((f) => IMG.test(f)) : []);
const key = (file: string) => slugify(basename(file, extname(file)));

/** Quita un fondo de color sólido (chroma key suave tomando el color de las esquinas). */
async function ensureCutout(file: string): Promise<ReturnType<typeof sharp>> {
  const img = sharp(file).rotate();
  const meta = await img.metadata();
  if (meta.hasAlpha) {
    const { data } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
    const transparent = data.filter((a) => a < 250).length / data.length;
    if (transparent > 0.02) return img; // ya viene recortada
  }
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const corners = [px(2, 2), px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3)];
  const bg = [0, 1, 2].map((c) => corners.reduce((s, p) => s + p[c], 0) / 4);
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
    data[i + 3] = d < 28 ? 0 : d < 60 ? Math.round(((d - 28) / 32) * 255) : 255;
  }
  console.log(`   ↳ fondo sólido quitado por color: ${basename(file)}`);
  return sharp(data, { raw: info });
}

async function exportWebp(src: string, dest: string, max: number) {
  const img = await ensureCutout(src);
  const buf = await img.png().toBuffer();
  await sharp(buf).trim({ threshold: 1 }).resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 }).toFile(dest);
}

async function main() {
  const products: Record<string, string> = {};
  const ingredients: Record<string, string> = {};
  const report: string[] = [];

  for (const b of SEED_BUSINESSES) {
    const base = join(ROOT, "materiales", "negocios", b.slug, "productos");
    const finals = new Map(list(base).map((f) => [key(f), join(base, f)]));
    const autos = new Map(list(join(base, "recortes-automaticos")).map((f) => [key(f), join(base, "recortes-automaticos", f)]));
    const ingDir = join(base, "ingredientes");
    const outDir = join(PUBLIC, b.slug);
    mkdirSync(outDir, { recursive: true });

    for (const c of b.categories) {
      for (const p of c.products) {
        const pslug = slugify(p.name);
        const src = finals.get(pslug) ?? autos.get(pslug);
        if (!src) continue;
        await exportWebp(src, join(outDir, `${pslug}.webp`), 1400);
        products[`${b.slug}/${pslug}`] = `/products/${b.slug}/${pslug}.webp`;
        report.push(`✔ ${b.name} · ${p.name} ${finals.has(pslug) ? "(final)" : "(recorte automático)"}`);
      }
    }
    for (const f of list(ingDir)) {
      const k = key(f);
      const ing = Object.entries(INGREDIENTS).find(([id, d]) => id === k || slugify(d.label) === k);
      if (!ing) {
        console.warn(`✖ ingrediente desconocido: ${f}`);
        continue;
      }
      mkdirSync(join(PUBLIC, "ingredientes"), { recursive: true });
      await exportWebp(join(ingDir, f), join(PUBLIC, "ingredientes", `${ing[0]}.webp`), 500);
      ingredients[ing[0]] = `/products/ingredientes/${ing[0]}.webp`;
      report.push(`✔ ingrediente · ${ing[1].label}`);
    }
  }

  const out = `// GENERADO por scripts/sync-images.ts (npm run images) — NO EDITAR A MANO.
/** "<slug-negocio>/<slug-producto>" → URL del PNG/WebP recortado */
export const PRODUCT_IMAGES: Record<string, string> = ${JSON.stringify(products, null, 2)};

/** clave de ingrediente → URL del recorte */
export const INGREDIENT_IMAGES: Record<string, string> = ${JSON.stringify(ingredients, null, 2)};
`;
  writeFileSync(join(ROOT, "src", "config", "images.generated.ts"), out);
  console.log(report.join("\n") || "(no hay imágenes todavía)");
  console.log(`\n${Object.keys(products).length} productos · ${Object.keys(ingredients).length} ingredientes → src/config/images.generated.ts`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
