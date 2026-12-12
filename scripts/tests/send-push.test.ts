/** Prueba de la lógica de envío de la Edge Function (npm run test:push) */
import assert from "node:assert/strict";
import { processOutbox, type OutboxRow, type Target } from "../../supabase/functions/send-push/process";

const row = (id: number, audience: string): OutboxRow => ({
  id, audience, order_id: "o1", title: "🔔 Nuevo pedido DAM-1", body: "2 productos · $30.000", url: "/panel/cocina", tag: "order-o1", require_interaction: true,
});
const t = (id: string): Target => ({ subscription_id: id, endpoint: `https://push.test/${id}`, keys: { p256dh: "x", auth: "y" } });

async function main() {
  const log: string[] = [];
  const res = await processOutbox({
    claim: async () => [row(1, "business"), row(2, "drivers"), row(3, "customer"), row(4, "admin")],
    targets: async (id) => ({ 1: [t("ok"), t("gone")], 2: [t("down")], 3: [], 4: [t("ok2")] })[id] ?? [],
    send: async (target, payload, ttl, urgency) => {
      const p = JSON.parse(payload);
      assert.equal(p.title, "🔔 Nuevo pedido DAM-1");
      assert.equal(p.requireInteraction, true);
      log.push(`send ${target.subscription_id} ttl=${ttl} ${urgency}`);
      if (target.subscription_id === "gone") throw Object.assign(new Error("Gone"), { statusCode: 410 });
      if (target.subscription_id === "down") throw Object.assign(new Error("Server error"), { statusCode: 503 });
    },
    removeSubscription: async (id) => void log.push(`remove ${id}`),
    markSent: async (id, n, err) => void log.push(`sent ${id} n=${n} err=${err}`),
    markFailed: async (id, err) => void log.push(`failed ${id} ${err}`),
  });
  assert.deepEqual(res, { rows: 4, sent: 2, removed: 1, failed: 1 });
  assert.ok(log.includes("remove gone"), "borra la suscripción anulada (410)");
  assert.ok(log.includes("sent 1 n=1 err=null"), "aviso 1 enviado a 1");
  assert.ok(log.some((l) => l.startsWith("failed 2 503")), "error temporal: se reintenta");
  assert.ok(log.includes("sent 3 n=0 err=null"), "sin destinatarios: se da por enviado");
  assert.ok(log.includes("send ok ttl=600 high") && log.includes("send down ttl=300 high"), "TTL y urgencia por tipo");
  console.log("✔ send-push: envío, limpieza 410 y reintentos OK");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
