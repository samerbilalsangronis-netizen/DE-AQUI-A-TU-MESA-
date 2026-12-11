import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function StoreHeader() {
  return (
    <header className="glass pt-safe sticky top-0 z-30 border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="Inicio">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {!isSupabaseConfigured && (
            <span className="rounded-full bg-warning/15 px-3 py-1 text-xs font-bold text-warning">Modo demo</span>
          )}
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-cream md:block">
            Soy aliado
          </Link>
        </div>
      </div>
    </header>
  );
}
