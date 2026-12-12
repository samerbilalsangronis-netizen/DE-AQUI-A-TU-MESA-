"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { PanelNavItem } from "./PanelShell";

/** Menú del panel con la sección actual marcada */
export function PanelNav({ items, mobile }: { items: PanelNavItem[]; mobile?: boolean }) {
  const path = usePathname();
  const active = [...items].sort((a, b) => b.href.length - a.href.length).find((n) => path === n.href || path.startsWith(n.href + "/"))?.href;
  return (
    <nav className={mobile ? "flex gap-1 overflow-x-auto px-4 pb-2 md:hidden" : "hidden gap-1 md:flex"}>
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={active === n.href ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            active === n.href ? "bg-brand text-on-brand" : mobile ? "bg-cream/5" : "text-muted hover:bg-cream/5 hover:text-cream",
          )}
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}
