"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { homeForRole } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { UserRole } from "@/types/domain";

const schema = z.object({
  email: z.string().trim().email("Escribe un correo válido"),
  password: z.string().min(6, "La contraseña tiene al menos 6 caracteres"),
  next: z.string().optional(),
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
  if (!isSupabaseConfigured) {
    return { error: "Supabase no está configurado todavía (modo demo). Revisa el README." };
  }
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) return { error: "Correo o contraseña incorrectos" };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const role = (profile?.role ?? "customer") as UserRole;
  redirect(safeNext(parsed.data.next, role));
}

/** Modo demo (sin Supabase): entra al panel de un negocio del seed. */
export async function enterDemoPanel(formData: FormData) {
  if (isSupabaseConfigured) redirect("/login");
  const slug = String(formData.get("slug") ?? "");
  const { getBusinesses } = await import("@/lib/data/catalog");
  if (!(await getBusinesses()).some((b) => b.slug === slug)) redirect("/login");
  const { cookies } = await import("next/headers");
  const { DEMO_PANEL_COOKIE } = await import("@/lib/panel");
  (await cookies()).set(DEMO_PANEL_COOKIE, slug, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/panel") ? next : "/panel/cocina");
}
