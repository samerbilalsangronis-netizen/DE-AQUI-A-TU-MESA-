"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { matchDemoAccount } from "@/config/demoAccounts";
import { homeForRole } from "@/lib/auth";
import { getBusinesses } from "@/lib/data/catalog";
import { DEMO_DRIVER_COOKIE } from "@/lib/delivery/context";
import { DEMO_PANEL_COOKIE } from "@/lib/panel";
import { DEMO_ADMIN_COOKIE } from "@/lib/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { UserRole } from "@/types/domain";

const schema = z.object({
  email: z.string().trim().email("Escribe un correo válido"),
  password: z.string().min(6, "La contraseña tiene al menos 6 caracteres"),
  next: z.string().optional(),
  captchaToken: z.string().max(4096).optional(),
});

export interface LoginState {
  error?: string;
}

/** Solo se permite redirigir a rutas internas de la zona que corresponde al rol. */
function safeNext(next: string | undefined, role: UserRole): string {
  const home = homeForRole(role);
  if (!next || !next.startsWith("/") || next.startsWith("//")) return home;
  const zone = home === "/" ? null : "/" + home.split("/")[1];
  return zone && next.startsWith(zone) ? next : home;
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  // Modo demo: cuentas de prueba por negocio y por repartidor (misma contraseña que db:seed:users)
  if (!isSupabaseConfigured) {
    const slugs = (await getBusinesses()).map((b) => b.slug);
    const acc = matchDemoAccount(parsed.data.email, parsed.data.password, slugs);
    if (!acc) return { error: "Correo o contraseña incorrectos" };
    const jar = await cookies();
    const opts = { path: "/", httpOnly: true, sameSite: "lax" as const, maxAge: 60 * 60 * 24 * 30 };
    // una sesión a la vez: entrar con otra cuenta cierra la anterior
    jar.delete(DEMO_PANEL_COOKIE);
    jar.delete(DEMO_DRIVER_COOKIE);
    jar.delete(DEMO_ADMIN_COOKIE);
    if (acc.kind === "admin") {
      jar.set(DEMO_ADMIN_COOKIE, "1", opts);
      redirect(safeNext(parsed.data.next, "admin"));
    }
    if (acc.kind === "driver") {
      jar.set(DEMO_DRIVER_COOKIE, acc.id, opts);
      redirect(safeNext(parsed.data.next, "driver"));
    }
    jar.set(DEMO_PANEL_COOKIE, acc.slug, opts);
    redirect(safeNext(parsed.data.next, "business_owner"));
  }

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { captchaToken: parsed.data.captchaToken || undefined },
  });
  if (error && /captcha/i.test(error.message)) return { error: "No pudimos comprobar que no eres un robot. Inténtalo de nuevo." };
  if (error && error.status === 429) return { error: "Demasiados intentos. Espera unos minutos." };
  if (error || !data.user) return { error: "Correo o contraseña incorrectos" };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const role = (profile?.role ?? "customer") as UserRole;
  redirect(safeNext(parsed.data.next, role));
}

