/**
 * Edge Function: envía los avisos pendientes de public.push_outbox por Web Push (VAPID).
 * La despierta la base (pg_net) al insertar avisos y pg_cron cada minuto.
 *
 * Secretos (supabase secrets set ...):
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_WEBHOOK_SECRET
 * (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los pone Supabase.)
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { processOutbox, type OutboxRow, type Target } from "./process.ts";

const env = (k: string) => {
  const v = Deno.env.get(k);
  if (!v) throw new Error(`Falta el secreto ${k}`);
  return v;
};

webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const SECRET = env("PUSH_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });
  if (req.headers.get("Authorization") !== `Bearer ${SECRET}`) return new Response("No autorizado", { status: 401 });

  const result = await processOutbox({
    async claim() {
      const { data, error } = await sb.rpc("claim_push_outbox", { p_limit: 100 });
      if (error) throw error;
      return data as OutboxRow[];
    },
    async targets(id) {
      const { data, error } = await sb.rpc("push_targets", { p_outbox_id: id });
      if (error) throw error;
      return data as Target[];
    },
    async send(t, payload, ttl, urgency) {
      await webpush.sendNotification({ endpoint: t.endpoint, keys: t.keys }, payload, { TTL: ttl, urgency });
    },
    async removeSubscription(id) {
      await sb.from("push_subscriptions").delete().eq("id", id);
    },
    async markSent(id, count, error) {
      await sb.from("push_outbox").update({ sent_at: new Date().toISOString(), sent_count: count, last_error: error }).eq("id", id);
    },
    async markFailed(id, error) {
      // claimed_at se mantiene: otra pasada lo reintenta a los 2 min (máx. 5 intentos)
      await sb.from("push_outbox").update({ last_error: error }).eq("id", id);
    },
  });

  return Response.json(result);
});
