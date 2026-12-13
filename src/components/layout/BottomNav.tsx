"use client";
import { motion } from "framer-motion";
import { Home, Receipt, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/pedidos", label: "Pedidos", icon: Receipt },
  { href: "/perfil", label: "Perfil", icon: User },
] as const;

const noop = () => () => {};

/** Barra de navegación inferior fija (móvil) con indicador animado y efecto glass. */
export function BottomNav() {
  const pathname = usePathname();
  // La pestaña activa se marca solo en el navegador: cuando Vercel regenera la portada
  // (ISR) el servidor no siempre ve "/" y el HTML no coincidía (React #418).
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const active = hydrated && ITEMS.find((i) => (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)))?.href;
  // En el checkout la barra de "Hacer pedido" ocupa su lugar
  if (/\/[^/]+\/pedido\/?$/.test(pathname)) return null;

  return (
    <nav
      aria-label="Navegación principal"
      className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line md:hidden"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="mx-auto grid h-[var(--bottom-nav-h)] max-w-md grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = active === href;
          return (
            <li key={href} className="relative">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "pressable relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold",
                  isActive ? "text-cream" : "text-muted",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-indicator"
                    className="absolute top-2 h-9 w-14 rounded-full bg-brand/18"
                    style={{ backgroundColor: "color-mix(in oklab, var(--brand-primary) 18%, transparent)" }}
                    transition={SPRING.snappy}
                  />
                )}
                <Icon className="relative h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
