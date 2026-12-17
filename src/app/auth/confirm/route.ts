import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const TYPES: EmailOtpType[] = ["signup", "recovery", "email", "email_change", "invite", "magiclink"];

function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next;
}

/**
 * Enlaces de los correos de Supabase (confirmar cuenta, recuperar contraseña).
 * Acepta las dos formas:
 *  · ?token_hash=…&type=…  (plantillas recomendadas: funcionan aunque se abran en otro navegador)
 *  · ?code=…               (enlace por defecto de Supabase, flujo PKCE)
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const tokenHash = url.searchParams.get("token_hash");
  const code = url.searchParams.get("code");
  let next = safeNext(url.searchParams.get("next"));
  if (type === "recovery" && !next.startsWith("/nueva-clave")) next = "/nueva-clave";

  const fail = () => NextResponse.redirect(new URL("/entrar?aviso=enlace", request.url));
  if (!isSupabaseConfigured) return fail();

  const supabase = await getSupabaseServerClient();
  if (tokenHash && type && TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return fail();
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return fail();
  } else {
    return fail();
  }
  return NextResponse.redirect(new URL(next, request.url));
}
