/**
 * Genera /materiales/negocios/<slug>/prompts-imagenes.md con los prompts listos
 * para copiar en ChatGPT:
 *   0. Prompt maestro (se pega una vez al inicio del chat).
 *   1. Versión ÉPICA del producto que abre el hero.
 *   2. Por producto: "mejorar foto" si existe productos/originales/<Nombre>.jpg,
 *      o "crear desde cero" si el menú no trae foto.
 *   3. Ingredientes flotantes en PNG.
 *   npm run prompts
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ingredient } from "../src/config/ingredients";
import { demoBusinesses } from "../src/lib/data/seed-adapter";
import {
  CHROMA_HEX,
  epicHeroPrompt,
  improvePrompt,
  ingredientImagePrompt,
  masterPrompt,
  productImagePrompt,
  type ImagePromptInput,
} from "../src/lib/imagePrompt";

const root = join(__dirname, "..", "materiales", "negocios");
const strip = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

for (const b of demoBusinesses()) {
  const dir = join(root, b.slug);
  mkdirSync(join(dir, "productos"), { recursive: true });
  const originalsDir = join(dir, "productos", "originales");
  const originals = existsSync(originalsDir) ? readdirSync(originalsDir) : [];
  const findOriginal = (name: string) =>
    originals.find((f) => strip(f.replace(/\.[^.]+$/, "")) === strip(name));

  const products = b.categories.flatMap((c) => c.products.map((p) => ({ c, p })));
  const hero = [...products].filter(({ p }) => p.is_featured).sort((a, z) => z.p.price - a.p.price)[0] ?? products[0];
  const input = (p: (typeof products)[number]["p"]): ImagePromptInput => ({
    name: p.name,
    description: p.description,
    productType: p.product_type,
    bgColor: p.bg_color,
    floating: p.floating_elements.map((f) => f.key),
  });

  const ingredients = new Set<string>();
  const out: string[] = [
    `# Prompts de imágenes — ${b.name}`,
    "",
    "> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).",
    "",
    "## Cómo usarlo",
    "",
    "1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).",
    "2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.",
    `3. Descarga el PNG y guárdalo en \`materiales/negocios/${b.slug}/productos/\` con el **nombre exacto** (ej. \`${hero?.p.name ?? "Producto"}.png\`).`,
    `   Si salió con fondo azul ${CHROMA_HEX} en vez de transparente, no pasa nada: \`npm run images\` lo recorta.`,
    "4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *\"Same angle, light and scale as the previous ones.\"*",
    "",
    "---",
    "",
    "## 0. Prompt maestro (pegar primero)",
    "",
    "```",
    masterPrompt(b.name),
    "```",
    "",
  ];

  if (hero) {
    const orig = findOriginal(hero.p.name);
    out.push(
      "---",
      "",
      `## 1. ⚡ Hero épico — ${hero.p.name}`,
      "",
      `Es el primer producto que se ve al entrar a ${b.name}. ${orig ? `📷 Adjunta \`productos/originales/${orig}\`.` : "No hay foto: se crea desde la descripción."}`,
      `Guárdala como \`${hero.p.name} - epico.png\` (la versión normal también se hace en la sección 2).`,
      "",
      "```",
      epicHeroPrompt(input(hero.p)),
      "```",
      "",
    );
  }

  out.push("---", "", "## 2. Fotos de producto", "");
  for (const c of b.categories) {
    out.push(`### ${c.name}`, "");
    for (const p of c.products) {
      p.floating_elements.forEach((f) => ingredients.add(f.key));
      const orig = findOriginal(p.name);
      out.push(
        `#### ${p.name}${p.is_featured ? " ⭐" : ""} — ${orig ? `📷 mejorar foto (\`originales/${orig}\`)` : "✨ crear desde cero"}`,
        "",
        `Fondo en la app: \`${p.bg_color}\` · Ingredientes flotantes: ${p.floating_elements.map((f) => f.label).join(", ") || "—"}`,
        "",
        "```",
        orig ? improvePrompt(input(p)) : productImagePrompt(input(p)),
        "```",
        "",
      );
    }
  }

  out.push(
    "---",
    "",
    "## 3. Ingredientes flotantes (PNG individuales)",
    "",
    `Guárdalos en \`materiales/negocios/${b.slug}/productos/ingredientes/\` con el nombre en español (ej. \`Lechuga.png\`).`,
    "",
  );
  for (const key of ingredients) {
    out.push(`#### ${ingredient(key).label}`, "", "```", ingredientImagePrompt(key), "```", "");
  }
  writeFileSync(join(dir, "prompts-imagenes.md"), out.join("\n"));
  console.log(`✔ ${b.slug}/prompts-imagenes.md`);
}
