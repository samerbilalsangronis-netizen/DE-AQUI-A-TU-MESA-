/**
 * Vista previa estática de la tienda (para compartir como página): un solo bundle,
 * navegación por #hash y rutas relativas. Usa los mismos componentes de src/.
 *   npm run build && npm run preview:build   →  preview/site/
 */
import { build } from "esbuild";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const OUT = join(HERE, "site");
const NEXT_STATIC = join(ROOT, ".next", "static");
if (!existsSync(join(NEXT_STATIC, "css"))) throw new Error("Primero corre `npm run build` (de ahí salen el CSS y las fuentes).");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "media"), { recursive: true });

await build({
  entryPoints: [join(HERE, "main.tsx")], bundle: true, minify: true, format: "esm", target: "es2020",
  outfile: join(OUT, "app.js"), jsx: "automatic", tsconfig: join(ROOT, "tsconfig.json"), logLevel: "warning",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SUPABASE_URL": '""', "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""', "process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY": '""' },
  alias: {
    "next/link": join(HERE, "shims/link.tsx"),
    "next/image": join(HERE, "shims/image.tsx"),
    "next/navigation": join(HERE, "shims/navigation.ts"),
  },
  plugins: [{ name: "rel-assets", setup(b) {
    // el visor sirve la página dentro de una subcarpeta: rutas absolutas → relativas
    b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, (a) => ({
      contents: readFileSync(a.path, "utf8").replace(/(["'`])\/(products|businesses|placeholders)\//g, "$1$2/"),
      loader: a.path.endsWith("x") ? "tsx" : "ts",
    }));
  } }],
});

// CSS de Tailwind ya compilado por Next, con las fuentes en rutas relativas
const css = readdirSync(join(NEXT_STATIC, "css")).filter((f) => f.endsWith(".css"));
let styles = css.map((f) => readFileSync(join(NEXT_STATIC, "css", f), "utf8")).join("\n").replaceAll("/_next/static/media/", "media/");
for (const m of new Set(styles.match(/media\/[^)"']+/g) ?? [])) cpSync(join(NEXT_STATIC, m), join(OUT, m));
writeFileSync(join(OUT, "styles.css"), styles);

for (const dir of ["products", "businesses"]) if (existsSync(join(ROOT, "public", dir))) cpSync(join(ROOT, "public", dir), join(OUT, dir), { recursive: true });
cpSync(join(ROOT, "public", "placeholders", "emoji"), join(OUT, "placeholders", "emoji"), { recursive: true, filter: (s) => !s.endsWith(".md") });

// clases de next/font (definen --font-anton y --font-manrope)
const fontVars = [...new Set(styles.match(/__variable_[0-9a-f]+/g) ?? [])].join(" ");
writeFileSync(join(OUT, "index.html"), `<!DOCTYPE html>
<html lang="es-VE" class="${fontVars}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>De Aquí a Tu Mesa · Vista previa</title>
<meta name="claude:search" content="Vista previa de una app de delivery de comida local con un hero animado: el plato estrella de cada negocio pasa en grande con sus ingredientes flotando, y la hamburguesería tiene fondo negro con brasas y chispas. Se puede entrar al menú de cada negocio y armar un carrito. Parecida a Uber Eats o Rappi.">
<meta name="theme-color" content="#0F0D0B">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<div id="app"></div>
<script type="module" src="app.js"></script>
</body>
</html>
`);
console.log(`✔ preview/site (${readdirSync(OUT).length} entradas)`);
