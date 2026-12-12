import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { getSessionProfile, homeForRole } from "@/lib/auth";
import { getBusinesses } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { enterDemoPanel } from "./actions";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const profile = await getSessionProfile();
  if (profile && profile.role !== "customer") redirect(homeForRole(profile.role));

  return (
    <main className="pt-safe mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-10 self-start">
        <Logo />
      </Link>
      <h1 className="display text-5xl">Panel de aliados</h1>
      <p className="mb-8 mt-3 text-muted">Negocios, repartidores y administración.</p>
      {isSupabaseConfigured ? (
        <LoginForm next={next} />
      ) : (
        <DemoPanels next={next} />
      )}
      <p className="mt-8 text-center text-sm text-muted">
        ¿Eres cliente? No necesitas cuenta: <Link href="/" className="font-bold text-cream underline">pide aquí</Link>.
      </p>
    </main>
  );
}

/** Sin Supabase: elegir un negocio para probar su panel (los pedidos de prueba se ven aquí). */
async function DemoPanels({ next }: { next?: string }) {
  const businesses = await getBusinesses();
  return (
    <div>
      <p className="mb-4 rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning">
        Modo demo: entra al panel de un negocio. Haz un pedido en la tienda (otra pestaña) y llegará a su cocina.
      </p>
      <form action={enterDemoPanel} className="grid gap-2">
        <input type="hidden" name="next" value={next ?? ""} />
        {businesses.map((b) => (
          <button
            key={b.slug}
            name="slug"
            value={b.slug}
            className="pressable flex h-14 items-center gap-3 rounded-2xl bg-ink-2 px-4 text-left font-bold hover:bg-cream/5"
          >
            <span className="h-6 w-6 shrink-0 rounded-full" style={{ backgroundColor: b.theme.primary }} />
            {b.name}
          </button>
        ))}
      </form>
    </div>
  );
}
