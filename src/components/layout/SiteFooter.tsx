import Link from "next/link";

/**
 * Pie de página de la tienda. El acceso de los negocios va aquí, discreto y al final:
 * el cliente no lo ve mientras compra. (También se entra directo por /aliados.)
 */
export function SiteFooter() {
  return (
    <footer className="mt-6 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} De Aquí a Tu Mesa · La Grita, Táchira</p>
        <Link href="/login" rel="nofollow" className="self-start text-muted/70 underline-offset-4 hover:text-cream hover:underline sm:self-auto">
          Acceso para negocios aliados
        </Link>
      </div>
    </footer>
  );
}
