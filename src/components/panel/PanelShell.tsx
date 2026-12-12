import { LogOut } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { themeStyle } from "@/components/theme/BusinessTheme";
import type { BusinessTheme } from "@/types/domain";
import { PanelNav } from "./PanelNav";

export interface PanelNavItem {
  href: string;
  label: string;
}

/**
 * Marco común de los paneles (negocio, repartidor, admin).
 * Si recibe `theme`, el panel toma los colores del negocio.
 */
export function PanelShell({
  title,
  subtitle,
  theme,
  nav = [],
  logo,
  notice,
  logoutHref,
  children,
}: {
  title: string;
  subtitle?: string;
  theme?: BusinessTheme;
  nav?: PanelNavItem[];
  logo?: string | null;
  notice?: string;
  /** Vista previa estática: salir es un enlace en vez de un POST */
  logoutHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={theme ? themeStyle(theme) : undefined} className="min-h-dvh bg-ink text-cream">
      <header className="pt-safe sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand font-display text-lg italic text-on-brand">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-full w-full object-cover" />
            ) : theme ? (
              title.charAt(0)
            ) : (
              <LogoMark className="h-10 w-10" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold leading-tight">{title}</p>
            {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
          </div>
          <PanelNav items={nav} />
          {logoutHref ? (
            <Link href={logoutHref} className="pressable grid h-12 w-12 place-items-center rounded-full text-muted hover:bg-cream/5 hover:text-cream" aria-label="Salir del panel">
              <LogOut className="h-5 w-5" />
            </Link>
          ) : (
            <form action="/auth/signout" method="post">
              <button className="pressable grid h-12 w-12 place-items-center rounded-full text-muted hover:bg-cream/5 hover:text-cream" aria-label="Cerrar sesión">
                <LogOut className="h-5 w-5" />
              </button>
            </form>
          )}
        </div>
        {nav.length > 1 && <PanelNav items={nav} mobile />}
      </header>
      {notice && <p className="bg-warning/15 px-4 py-2 text-center text-xs font-bold text-warning">{notice}</p>}
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}

export function PhaseNotice({ phase, children }: { phase: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-brand">{phase}</p>
      <div className="mt-2 text-muted">{children}</div>
    </div>
  );
}
