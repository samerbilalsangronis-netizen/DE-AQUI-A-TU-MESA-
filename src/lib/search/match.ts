/** Tipos y búsqueda del lado del cliente (sin importar el seed: no infla el bundle) */
export interface SearchBusiness {
  slug: string;
  name: string;
  tagline: string | null;
  category: string;
  categoryLabel: string;
  color: string;
  isOpen: boolean;
  icon: string | null;
  text: string;
}
export interface SearchProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  emoji: string;
  color: string;
  available: boolean;
  businessSlug: string;
  businessName: string;
  text: string;
}
export interface SearchIndex {
  businesses: SearchBusiness[];
  products: SearchProduct[];
  categories: { key: string; label: string; emoji: string }[];
}

/** minúsculas y sin acentos: "Pañuelo Árabe" → "panuelo arabe" */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Todas las palabras deben aparecer; puntúa más si el nombre empieza con la búsqueda */
export function runSearch(index: SearchIndex, query: string, category: string | null) {
  const q = normalize(query);
  const words = q.split(" ").filter(Boolean);
  const match = (text: string) => words.every((w) => text.includes(w));
  const score = (name: string) => {
    const n = normalize(name);
    return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2;
  };
  const inCat = (slug: string) => !category || index.businesses.find((b) => b.slug === slug)?.category === category;
  const businesses = index.businesses
    .filter((b) => (!category || b.category === category) && (!words.length || match(b.text)))
    .sort((a, b) => score(a.name) - score(b.name));
  const products = words.length
    ? index.products
        .filter((p) => inCat(p.businessSlug) && match(p.text))
        .sort((a, b) => score(a.name) - score(b.name) || Number(b.available) - Number(a.available))
        .slice(0, 40)
    : [];
  return { businesses, products };
}
