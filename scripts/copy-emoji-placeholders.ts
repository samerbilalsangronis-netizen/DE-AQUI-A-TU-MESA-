/**
 * Copia a /public/placeholders/emoji solo los SVG de Twemoji que usa la app.
 * Uso: npm run placeholders -- <ruta a node_modules/@twemoji/svg o carpeta con los svg>
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { INGREDIENTS } from "../src/config/ingredients";
import { ALL_PRODUCT_EMOJIS, emojiCode } from "../src/config/productVisuals";

const src = process.argv[2] ?? join(__dirname, "..", "node_modules", "@twemoji", "svg");
const out = join(__dirname, "..", "public", "placeholders", "emoji");
mkdirSync(out, { recursive: true });
const emojis = new Set([...ALL_PRODUCT_EMOJIS, ...Object.values(INGREDIENTS).map((i) => i.emoji)]);
let missing = 0;
for (const e of emojis) {
  const code = emojiCode(e);
  const file = join(src, `${code}.svg`);
  if (!existsSync(file)) {
    console.warn(`✖ falta ${e} (${code})`);
    missing++;
    continue;
  }
  copyFileSync(file, join(out, `${code}.svg`));
}
console.log(`✔ ${emojis.size - missing} SVG copiados → ${out}`);
