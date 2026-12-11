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
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { heroProducts } from "../src/components/hero/slides";
import { IMAGE_NOTES } from "../src/config/imageNotes";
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
  const hero = heroProducts(b)[0] ? products.find(({ p }) => p.id === heroProducts(b)[0].product.id) : products[0];
  const mood = b.theme.hero_effect;
  const input = (p: (typeof products)[number]["p"]): ImagePromptInput => ({
    name: p.name,
    description: p.description,
    productType: p.product_type,
    bgColor: p.bg_color,
    floating: p.floating_elements.map((f) => f.key),
    notes: IMAGE_NOTES[`${b.slug}/${p.slug}`],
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
    masterPrompt(b.name, mood),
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

  // ---------- Paquete para ChatGPT: foto + prompt exacto, en orden ----------
  if (!originals.length) continue;
  const pack = join(dir, "chatgpt");
  rmSync(pack, { recursive: true, force: true });
  mkdirSync(join(pack, "ingredientes"), { recursive: true });
  const heroIds = heroProducts(b).map((h) => h.product.id);
  const ordered = [
    ...heroIds.map((id) => products.find(({ p }) => p.id === id)!),
    ...products.filter(({ p }) => !heroIds.includes(p.id)),
  ];
  const pad = (n: number) => String(n).padStart(2, "0");
  const fileSafe = (n: string) => n.replace(/[\\/:*?"<>|]/g, "");
  writeFileSync(join(pack, "00-PRIMERO-prompt-maestro.txt"), masterPrompt(b.name, mood) + "\n");
  const index: string[] = [];
  ordered.forEach(({ p }, i) => {
    const orig = findOriginal(p.name);
    const base = `${pad(i + 1)}-${fileSafe(p.name)}`;
    if (orig) copyFileSync(join(originalsDir, orig), join(pack, `${base}${orig.slice(orig.lastIndexOf("."))}`));
    writeFileSync(join(pack, `${base}.txt`), (orig ? improvePrompt(input(p)) : productImagePrompt(input(p))) + "\n");
    index.push(`| ${pad(i + 1)} | ${p.name}${i === 0 ? " ⭐ estrella" : ""} | ${orig ? "📷 adjuntar foto + prompt" : "✨ solo prompt"} | \`${p.name}.png\` |`);
  });
  const ingKeys = [...new Set(ordered.flatMap(({ p }) => p.floating_elements.map((f) => f.key)))];
  ingKeys.forEach((k, i) => {
    writeFileSync(join(pack, "ingredientes", `${pad(i + 1)}-${ingredient(k).label}.txt`), ingredientImagePrompt(k) + "\n");
  });
  writeFileSync(
    join(pack, "LEEME.md"),
    [
      `# ${b.name}: fotos para ChatGPT`,
      "",
      "1. Abre **un chat nuevo** en ChatGPT y pega `00-PRIMERO-prompt-maestro.txt`.",
      "2. Para cada número: si hay foto (`.jpg`), **adjúntala** y pega el `.txt` con el mismo número. Si no hay foto, pega solo el `.txt`.",
      "3. Un producto por mensaje, en orden (el 01 es el plato estrella que abre el hero).",
      `4. Descarga cada PNG y guárdalo en \`materiales/negocios/${b.slug}/productos/\` con el nombre de la última columna.`,
      "5. Luego los **ingredientes** (carpeta `ingredientes/`), en el mismo chat, para que tengan la misma luz. Guárdalos en",
      `   \`materiales/negocios/${b.slug}/productos/ingredientes/\` con su nombre (ej. \`Tocineta.png\`). Son los que flotan alrededor del producto.`,
      `6. Si una sale con fondo azul ${CHROMA_HEX} en vez de transparente, no pasa nada: la app lo recorta.`,
      "",
      "| # | Producto | Qué hacer | Guardar como |",
      "|---|---|---|---|",
      ...index,
      "",
      "## Ingredientes",
      "",
      ...ingKeys.map((k, i) => `- ${pad(i + 1)} · ${ingredient(k).label} → \`${ingredient(k).label}.png\``),
      "",
    ].join("\n"),
  );
  console.log(`✔ ${b.slug}/chatgpt/ (${ordered.length} productos, ${ingKeys.length} ingredientes)`);
}
