/**
 * Lógica de envío (sin dependencias de Deno, para poder probarla con Node).
 * La base ya decidió QUÉ avisar y A QUIÉN (push_outbox + push_targets): aquí solo
 * se arma el mensaje, se envía y se limpian las suscripciones muertas.
 */
export interface OutboxRow {
  id: number;
  audience: string;
  order_id: string | null;
  title: string;
  body: string;
  url: string;
  tag: string | null;
  require_interaction: boolean;
}

export interface Target {
  subscription_id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
  requireInteraction: boolean;
  audience: string;
  orderId: string | null;
}

export interface Deps {
  claim(): Promise<OutboxRow[]>;
  targets(outboxId: number): Promise<Target[]>;
  /** Lanza un error con statusCode si el servicio de push lo rechaza */
  send(target: Target, payload: string, ttlSeconds: number, urgency: "high" | "normal"): Promise<void>;
  removeSubscription(id: string): Promise<void>;
  markSent(outboxId: number, sentCount: number, error: string | null): Promise<void>;
  markFailed(outboxId: number, error: string): Promise<void>;
}

export function toPayload(row: OutboxRow): PushPayload {
  return {
    title: row.title,
    body: row.body,
    url: row.url,
    tag: row.tag ?? undefined,
    requireInteraction: row.require_interaction,
    audience: row.audience,
    orderId: row.order_id,
  };
}

/** Avisos operativos (negocio/repartidores) valen poco después de unos minutos */
const TTL: Record<string, number> = { business: 600, drivers: 300, driver: 900, admin: 900, customer: 3600 };

export async function processOutbox(deps: Deps): Promise<{ rows: number; sent: number; removed: number; failed: number }> {
  const rows = await deps.claim();
  let sent = 0;
  let removed = 0;
  let failed = 0;
  for (const row of rows) {
    const payload = JSON.stringify(toPayload(row));
    const targets = await deps.targets(row.id);
    let ok = 0;
    const errors: string[] = [];
    await Promise.all(
      targets.map(async (t) => {
        try {
          await deps.send(t, payload, TTL[row.audience] ?? 600, row.audience === "customer" ? "normal" : "high");
          ok++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          // 404/410: el navegador anuló la suscripción → se borra
          if (status === 404 || status === 410) {
            await deps.removeSubscription(t.subscription_id);
            removed++;
          } else {
            errors.push(`${status ?? "?"} ${(e as Error).message ?? e}`.slice(0, 200));
          }
        }
      }),
    );
    sent += ok;
    // Si todos fallaron por un error temporal, se reintenta en la siguiente pasada
    if (targets.length && ok === 0 && errors.length) {
      failed++;
      await deps.markFailed(row.id, errors[0]);
    } else {
      await deps.markSent(row.id, ok, errors[0] ?? null);
    }
  }
  return { rows: rows.length, sent, removed, failed };
}
