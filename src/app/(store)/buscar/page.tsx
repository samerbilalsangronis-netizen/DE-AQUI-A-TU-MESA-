import { SearchView } from "@/components/search/SearchView";
import { getBusinessWithMenu, getBusinesses } from "@/lib/data/catalog";
import { buildSearchIndex } from "@/lib/search";

export const metadata = { title: "Buscar" };
export const revalidate = 60;

/** Buscador global: el índice (negocios + productos) se arma en el servidor. */
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, list] = await Promise.all([searchParams, getBusinesses()]);
  const full = (await Promise.all(list.map((b) => getBusinessWithMenu(b.slug)))).filter((b) => b !== null);
  return <SearchView index={buildSearchIndex(full)} initialQuery={q ?? ""} />;
}
