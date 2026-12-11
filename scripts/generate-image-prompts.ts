/**
 * Genera /materiales/negocios/<slug>/prompts-imagenes.md con los prompts listos
 * para copiar en ChatGPT (foto de producto + ingredientes flotantes).
 *   npm run prompts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ingredient } from "../src/config/ingredients";
import { demoBusinesses } from "../src/lib/data/seed-adapter";
import { ingredientImagePrompt } from "../src/lib/imagePrompt";

const root = join(__dirname, "..", "materiales", "negocios");

for (const b of demoBusinesses()) {
  const dir = join(root, b.slug);
  mkdirSync(join(dir, "productos"), { recursive: true });
  const ingredients = new Set<string>();
  const out: string[] = [
    `# Prompts de imágenes — ${b.name}`,
    "",
    "> Generado automáticamente desde `src/config/businesses.seed.ts` (`npm run prompts`).",
    "> Copia cada bloque en ChatGPT (generación de imágenes). Guarda la imagen en",
    `> \`materiales/negocios/${b.slug}/productos/\` con el **nombre exacto del producto** (ej. \`${b.categories[0]?.products[0]?.name ?? "Producto"}.png\`).`,
    "",
    "---",
    "",
    "## 1. Fotos de producto",
    "",
  ];
  for (const c of b.categories) {
    out.push(`### ${c.name}`, "");
    for (const p of c.products) {
      p.floating_elements.forEach((f) => ingredients.add(f.key));
      out.push(
        `#### ${p.name}${p.is_featured ? " ⭐" : ""}`,
        "",
        `Fondo: \`${p.bg_color}\` · Ingredientes flotantes: ${p.floating_elements.map((f) => f.label).join(", ") || "—"}`,
        "",
        "```",
        p.image_prompt ?? "",
        "```",
        "",
      );
    }
  }
  out.push("---", "", "## 2. Ingredientes flotantes (PNG individuales)", "",
    `Guárdalos en \`materiales/negocios/${b.slug}/productos/ingredientes/\` con el nombre en español (ej. \`Lechuga.png\`).`, "");
  for (const key of ingredients) {
    out.push(`#### ${ingredient(key).label}`, "", "```", ingredientImagePrompt(key), "```", "");
  }
  writeFileSync(join(dir, "prompts-imagenes.md"), out.join("\n"));
  console.log(`✔ ${b.slug}/prompts-imagenes.md`);
}
