/**
 * Convierte un menú pegado como texto (de WhatsApp, Instagram o una foto transcrita)
 * en categorías y productos. Reglas sencillas y predecibles:
 *   - Una línea que termina en precio es un producto:  "Perro Fatness - salchicha, queso ... 12.000"
 *     El nombre va antes de " - ", " – " o ": "; lo demás es la descripción.
 *   - Una línea sin precio que termina en ":" o está en MAYÚSCULAS es una categoría.
 *   - Cualquier otra línea sin precio se suma a la descripción del producto anterior
 *     (o es una categoría si aún no hay productos debajo de la actual).
 * Precios: "12.000", "12,000", "$12000", "12k", "12 mil".
 */
export interface ParsedProduct {
  name: string;
  description: string;
  price: number;
  product_type: string | null;
}
export interface ParsedCategory {
  name: string;
  products: ParsedProduct[];
}

const PRICE = /(?:^|[\s.:\-–—|=…$])\$?\s*(\d{1,3}(?:[.,\s]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|mil|cop|pesos|\$)?\s*$/i;

export function parsePrice(raw: string, unit?: string): number {
  let n: number;
  if (/^\d{1,3}([.,\s]\d{3})+$/.test(raw)) n = Number(raw.replace(/[.,\s]/g, ""));
  else n = Number(raw.replace(",", "."));
  if (unit && /^(k|mil)$/i.test(unit)) n *= 1000;
  // "12" o "12.5" sin unidad en un menú en pesos casi siempre son miles
  if (n > 0 && n < 1000) n *= 1000;
  return Math.round(n);
}

const TYPE_RULES: [RegExp, string][] = [
  [/hamburgues|burger/i, "burger"],
  [/pizza/i, "pizza"],
  [/perro|hot ?dog|perrito/i, "hot dog"],
  [/shawarma|kebab|falafel|árabe|arabe/i, "shawarma wrap"],
  [/papas|fries/i, "french fries"],
  [/pollo|alitas|wings|nuggets/i, "fried chicken"],
  [/arepa|empanada|pastelito|cachapa/i, "arepa"],
  [/pasta|espagueti|lasaña|lasagna/i, "pasta"],
  [/torta|postre|brownie|quesillo|helado|cheesecake/i, "cake"],
  [/batido|merengada|milkshake/i, "milkshake"],
  [/refresco|coca|pepsi|soda|malta/i, "soda bottle"],
  [/jugo|limonada/i, "juice"],
  [/cerveza|beer|polar/i, "beer"],
  [/cóctel|coctel|mojito|margarita|piña colada/i, "cocktail"],
  [/café|cafe|capuchino|latte/i, "coffee"],
];

export function guessType(...texts: string[]): string | null {
  for (const t of texts) {
    const hit = TYPE_RULES.find(([re]) => re.test(t));
    if (hit) return hit[1];
  }
  return null;
}

const tidy = (s: string) =>
  s
    .replace(/^[\s•·*\-–—▪►\p{Extended_Pictographic}\uFE0F]+/u, "")
    .replace(/[\s.:\-–—|=…]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

const isHeading = (line: string) => /:\s*$/.test(line) || (/[A-ZÁÉÍÓÚÑ]/.test(line) && line === line.toUpperCase() && line.length <= 40);

export function parseMenuText(text: string): ParsedCategory[] {
  const cats: ParsedCategory[] = [];
  let cat: ParsedCategory | null = null;
  let last: ParsedProduct | null = null;
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const isProduct = (l?: string) => {
    const m = l?.match(PRICE);
    return !!m && !!tidy(l!.slice(0, m.index));
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(PRICE);
    const before = m ? line.slice(0, m.index).trim() : "";
    if (m && tidy(before)) {
      const body = tidy(before);
      const split = body.match(/^(.+?)\s*(?:\s[-–—]\s|:\s|\(\s*)(.+?)\)?$/);
      const name = tidy(split ? split[1] : body);
      const description = split ? tidy(split[2]) : "";
      if (!cat) cats.push((cat = { name: "Menú", products: [] }));
      last = { name, description, price: parsePrice(m[1].trim(), m[2]), product_type: null };
      cat.products.push(last);
      continue;
    }
    const clean = tidy(line);
    if (!clean) continue;
    const shortTitle = clean.split(" ").length <= 4 && !clean.includes(",") && /^[\p{Lu}\p{So}]/u.test(clean) && isProduct(lines[i + 1]);
    if (isHeading(line) || shortTitle || !cat || !cat.products.length || !last) {
      cats.push((cat = { name: titleCase(clean), products: [] }));
      last = null;
    } else {
      last.description = last.description ? `${last.description}, ${clean}` : clean;
    }
  }
  for (const c of cats) for (const p of c.products) p.product_type = guessType(p.name, c.name, p.description);
  return cats.filter((c) => c.products.length);
}

function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}
