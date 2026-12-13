import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Cliente anónimo SIN cookies para datos públicos (catálogo, zonas).
 * Sirve durante el build (generateStaticParams) y en ISR, donde no existe
 * una petición ni `cookies()`. RLS aplica como rol `anon`.
 */
let client: ReturnType<typeof createClient> | null = null;
export function getSupabasePublicClient() {
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}
