import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { getSessionProfile, homeForRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { DEMO_DOMAIN, DEMO_PASSWORD } from "@/config/demoAccounts";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Acceso aliados", robots: { index: false, follow: false } };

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
      <p className="mb-8 mt-3 text-muted">Acceso para negocios, repartidores y administración. Cada cuenta tiene su propia contraseña.</p>
      {!isSupabaseConfigured && (
        <p className="mb-6 rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning">
          Modo demo: negocios con <b>&lt;negocio&gt;@{DEMO_DOMAIN}</b> (ej. <b>fatness@{DEMO_DOMAIN}</b>), repartidores con{" "}
          <b>repartidor1@{DEMO_DOMAIN}</b> (1 a 3) y administración con <b>admin@{DEMO_DOMAIN}</b>. Contraseña: <b>{DEMO_PASSWORD}</b>.
        </p>
      )}
      <LoginForm next={next} />
      <p className="mt-8 text-center text-sm text-muted">
        ¿Eres cliente? <Link href="/entrar" className="font-bold text-cream underline">Entra aquí</Link> o <Link href="/registro" className="font-bold text-cream underline">crea tu cuenta</Link>.
      </p>
    </main>
  );
}

