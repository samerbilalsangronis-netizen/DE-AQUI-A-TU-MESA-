// ⚠️ Archivo generado con "npm run push:bundle" a partir de supabase/functions/send-push/.
// Pégalo completo en Supabase → Edge Functions → send-push (editor web). No lo edites a mano.
// supabase/functions/send-push/index.ts
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

// supabase/functions/send-push/process.ts
function toPayload(row) {
  return {
    title: row.title,
    body: row.body,
    url: row.url,
    tag: row.tag ?? void 0,
    requireInteraction: row.require_interaction,
    audience: row.audience,
    orderId: row.order_id
  };
}
var TTL = { business: 600, drivers: 300, driver: 900, admin: 900, customer: 3600 };
async function processOutbox(deps) {
  const rows = await deps.claim();
  let sent = 0;
  let removed = 0;
  let failed = 0;
  for (const row of rows) {
    const payload = JSON.stringify(toPayload(row));
    const targets = await deps.targets(row.id);
    let ok = 0;
    const errors = [];
    await Promise.all(
      targets.map(async (t) => {
        try {
          await deps.send(t, payload, TTL[row.audience] ?? 600, row.audience === "customer" ? "normal" : "high");
          ok++;
        } catch (e) {
          const status = e.statusCode;
          if (status === 404 || status === 410) {
            await deps.removeSubscription(t.subscription_id);
            removed++;
          } else {
            errors.push(`${status ?? "?"} ${e.message ?? e}`.slice(0, 200));
          }
        }
      })
    );
    sent += ok;
    if (targets.length && ok === 0 && errors.length) {
      failed++;
      await deps.markFailed(row.id, errors[0]);
    } else {
      await deps.markSent(row.id, ok, errors[0] ?? null);
    }
  }
  return { rows: rows.length, sent, removed, failed };
}

// supabase/functions/send-push/index.ts
var env = (k) => {
  const v = Deno.env.get(k);
  if (!v) throw new Error(`Falta el secreto ${k}`);
  return v;
};
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
var sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
var SECRET = env("PUSH_WEBHOOK_SECRET");
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("M\xE9todo no permitido", { status: 405 });
  if (req.headers.get("Authorization") !== `Bearer ${SECRET}`) return new Response("No autorizado", { status: 401 });
  const result = await processOutbox({
    async claim() {
      const { data, error } = await sb.rpc("claim_push_outbox", { p_limit: 100 });
      if (error) throw error;
      return data;
    },
    async targets(id) {
      const { data, error } = await sb.rpc("push_targets", { p_outbox_id: id });
      if (error) throw error;
      return data;
    },
    async send(t, payload, ttl, urgency) {
      await webpush.sendNotification({ endpoint: t.endpoint, keys: t.keys }, payload, { TTL: ttl, urgency });
    },
    async removeSubscription(id) {
      await sb.from("push_subscriptions").delete().eq("id", id);
    },
    async markSent(id, count, error) {
      await sb.from("push_outbox").update({ sent_at: (/* @__PURE__ */ new Date()).toISOString(), sent_count: count, last_error: error }).eq("id", id);
    },
    async markFailed(id, error) {
      await sb.from("push_outbox").update({ last_error: error }).eq("id", id);
    }
  });
  return Response.json(result);
});
