import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Limpieza semanal de imágenes (la llama Vercel Cron, ver vercel.json).
 * Borra los comprobantes de pago y las fotos de cédula ya revisadas con más de
 * CLEANUP_DAYS días. Las cédulas pendientes de revisión no se tocan.
 * Protegida con CRON_SECRET (Vercel la envía como "Authorization: Bearer ...").
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CLEANUP_DAYS = 7;
const CHUNK = 100;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  let admin;
  try {
    admin = getSupabaseAdminClient();
  } catch {
    return NextResponse.json({ error: "Falta SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  }

  const { data, error } = await admin.rpc("image_cleanup_candidates", { p_days: CLEANUP_DAYS });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const byBucket = new Map<string, string[]>();
  for (const row of (data ?? []) as { bucket: string; path: string }[]) {
    byBucket.set(row.bucket, [...(byBucket.get(row.bucket) ?? []), row.path]);
  }

  const deleted: Record<string, number> = {};
  const failed: string[] = [];
  for (const [bucket, paths] of byBucket) {
    deleted[bucket] = 0;
    for (let i = 0; i < paths.length; i += CHUNK) {
      const batch = paths.slice(i, i + CHUNK);
      const { data: removed, error: e } = await admin.storage.from(bucket).remove(batch);
      if (e) failed.push(`${bucket}: ${e.message}`);
      else deleted[bucket] += removed?.length ?? 0;
    }
  }

  const { data: cleared, error: e2 } = await admin.rpc("image_cleanup_finish");
  if (e2) failed.push(`finish: ${e2.message}`);

  return NextResponse.json({ ok: failed.length === 0, days: CLEANUP_DAYS, deleted, cleared, failed });
}
