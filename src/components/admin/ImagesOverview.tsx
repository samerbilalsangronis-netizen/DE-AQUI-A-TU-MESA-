"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { AdminBusiness } from "@/lib/admin-types";
import { readableOn } from "@/lib/colors";
import { countImages, type ImageCounts } from "@/lib/images/status";
import { readDemoMenu } from "@/lib/menu/repo";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Estado de las fotos de cada negocio: con foto · prompt listo · pendiente. */
export function ImagesOverview({ businesses, counts: initial }: { businesses: AdminBusiness[]; counts: Record<string, ImageCounts> }) {
  const [counts, setCounts] = useState(initial);
  // demo: el menú editado vive en este navegador
  useEffect(() => {
    if (isSupabaseConfigured) return;
    const next = { ...initial };
    for (const b of businesses) {
      const menu = readDemoMenu(b.id);
      if (menu) next[b.id] = countImages(menu.flatMap((c) => c.products));
    }
    setCounts(next);
  }, [businesses, initial]);

  const all = Object.values(counts).reduce(
    (s, c) => ({ total: s.total + c.total, withPhoto: s.withPhoto + c.withPhoto, promptReady: s.promptReady + c.promptReady, pending: s.pending + c.pending }),
    { total: 0, withPhoto: 0, promptReady: 0, pending: 0 },
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-[var(--radius-card)] bg-ink-2 p-4 text-sm">
        <Stat value={all.withPhoto} label="con foto" dot="bg-success" />
        <Stat value={all.promptReady} label="prompt listo" dot="bg-warning" />
        <Stat value={all.pending} label="pendientes" dot="bg-cream/25" />
        <span className="ml-auto text-muted">{all.total} productos</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {businesses.map((b) => {
          const c = counts[b.id] ?? { total: 0, withPhoto: 0, promptReady: 0, pending: 0 };
          return (
            <Link key={b.id} href={`/admin/imagenes/${b.slug}`} className="pressable flex items-center gap-4 rounded-[var(--radius-card)] bg-ink-2 p-4 hover:bg-cream/5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-black" style={{ backgroundColor: b.theme.primary, color: readableOn(b.theme.primary) }}>
                {b.name[0]}
              </span>
              <span className="min-w-0 flex-1 space-y-2">
                <span className="flex items-baseline gap-2">
                  <span className="truncate font-extrabold">{b.name}</span>
                  {!b.is_active && <span className="rounded-full bg-cream/10 px-2 py-0.5 text-[10px] font-bold text-muted">Oculto</span>}
                </span>
                <Progress c={c} />
                <span className="block text-xs text-muted">
                  {c.total ? `${c.withPhoto} de ${c.total} con foto${c.promptReady ? ` · ${c.promptReady} con prompt listo` : ""}` : "Sin productos: pega el menú"}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ value, label, dot }: { value: number; label: string; dot: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      <b className="tabular-nums">{value}</b> <span className="text-muted">{label}</span>
    </span>
  );
}

function Progress({ c }: { c: ImageCounts }) {
  if (!c.total) return <span className="block h-2 rounded-full bg-cream/10" />;
  const seg = (n: number) => `${(n / c.total) * 100}%`;
  return (
    <span className="flex h-2 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={`${c.withPhoto} con foto, ${c.promptReady} con prompt, ${c.pending} pendientes`}>
      {c.withPhoto > 0 && <span className="bg-success" style={{ width: seg(c.withPhoto) }} />}
      {c.promptReady > 0 && <span className="bg-warning" style={{ width: seg(c.promptReady) }} />}
      {c.pending > 0 && <span className="bg-cream/20" style={{ width: seg(c.pending) }} />}
    </span>
  );
}
