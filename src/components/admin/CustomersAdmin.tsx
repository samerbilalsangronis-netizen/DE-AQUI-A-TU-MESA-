"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Ban, Copy, IdCard, KeyRound, Loader2, Search, ShieldCheck, Unlock, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { setPassword } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import * as demo from "@/lib/account/demo";
import { formatIdNumber, KYC_LABEL, type KycMode, type KycStatus } from "@/lib/account/types";
import { parseDbError } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

interface CustomerRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string;
  id_number: string | null;
  kyc_status: KycStatus;
  kyc_submitted_at: string | null;
  kyc_document_path: string | null;
  kyc_photo?: string | null; // solo demo
  kyc_note: string | null;
  blocked_at: string | null;
  blocked_reason: string | null;
  created_at: string;
  orders_count: number;
  orders_total: number;
  last_order_at: string | null;
}

type Filter = "" | "pending" | "none" | "verified" | "rejected" | "blocked";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "pending", label: "Por revisar" },
  { id: "", label: "Todos" },
  { id: "verified", label: "Verificados" },
  { id: "none", label: "Sin cédula" },
  { id: "rejected", label: "Rechazados" },
  { id: "blocked", label: "Bloqueados" },
];
const TONE: Record<KycStatus, string> = {
  none: "bg-cream/5 text-muted",
  pending: "bg-warning/15 text-warning",
  verified: "bg-success/15 text-success",
  rejected: "bg-danger/15 text-danger",
};

async function loadCustomers(search: string, filter: Filter): Promise<CustomerRow[]> {
  if (!isSupabaseConfigured) {
    const q = search.trim().toLowerCase();
    return demo
      .demoListCustomers()
      .filter((c) =>
        filter === "blocked" ? c.blocked : filter ? c.kyc_status === filter : true,
      )
      .filter((c) => !q || [c.full_name, c.email, c.phone, c.id_number ?? ""].some((v) => v.toLowerCase().includes(q)))
      .map((c) => ({
        ...c,
        kyc_document_path: c.kyc_photo ? "demo" : null,
        blocked_at: c.blocked ? c.created_at : null,
        orders_count: 0,
        orders_total: 0,
        last_order_at: null,
      }))
      .sort((a, b) => Number(b.kyc_status === "pending") - Number(a.kyc_status === "pending") || b.created_at.localeCompare(a.created_at));
  }
  const { data, error } = await getSupabaseBrowserClient().rpc("admin_list_customers", { p_search: search || null, p_kyc: filter || null });
  if (error) throw error;
  return (data ?? []).map((r: CustomerRow) => ({ ...r, orders_count: Number(r.orders_count), orders_total: Number(r.orders_total) }));
}

async function loadKycMode(): Promise<KycMode> {
  if (!isSupabaseConfigured) return demo.demoKycMode();
  const { data } = await getSupabaseBrowserClient().from("app_settings").select("kyc_mode").maybeSingle();
  return data?.kyc_mode === "approved" ? "approved" : "upload";
}

const dateLabel = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("es-VE", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—";

/** Clientes: revisar la foto de la cédula, aprobar o rechazar, bloquear y dar clave temporal */
export function CustomersAdmin() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("pending");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = useQuery({ queryKey: ["admin-customers", query, filter], queryFn: () => loadCustomers(query, filter) });
  const mode = useQuery({ queryKey: ["admin-kyc-mode"], queryFn: loadKycMode });
  const reload = () => qc.invalidateQueries({ queryKey: ["admin-customers"] });

  const setMode = async (m: KycMode) => {
    if (!isSupabaseConfigured) demo.demoSetKycMode(m);
    else {
      const { error } = await getSupabaseBrowserClient().from("app_settings").update({ kyc_mode: m }).eq("id", true);
      if (error) return alert(parseDbError(error).message);
    }
    qc.invalidateQueries({ queryKey: ["admin-kyc-mode"] });
    qc.invalidateQueries({ queryKey: ["account"] });
  };

  return (
    <div className="space-y-4">
      <section className="rounded-[22px] bg-ink-2 p-4">
        <p className="flex items-center gap-2 font-bold">
          <ShieldCheck className="h-5 w-5 text-brand" /> ¿Cuándo puede pedir un cliente nuevo?
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["upload", "Apenas sube su cédula", "Pide de una vez; tú la revisas después y puedes rechazarla o bloquearlo."],
              ["approved", "Cuando yo la apruebe", "Más seguro, pero el cliente espera a que revises antes de su primer pedido."],
            ] as [KycMode, string, string][]
          ).map(([id, title, text]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode.data === id}
              onClick={() => setMode(id)}
              className={cn(
                "pressable rounded-2xl border p-3 text-left",
                mode.data === id ? "border-brand bg-brand/10" : "border-line",
              )}
            >
              <b className="block text-sm">{title}</b>
              <span className="text-xs text-muted">{text}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo, teléfono o cédula"
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm outline-none focus:border-brand"
          />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="radiogroup" aria-label="Filtrar">
          {FILTERS.map((f) => (
            <button
              key={f.id || "all"}
              type="button"
              role="radio"
              aria-checked={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "pressable h-10 shrink-0 rounded-full px-4 text-sm font-bold",
                filter === f.id ? "bg-cream text-ink" : "bg-cream/5 text-muted",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {list.isPending ? (
        <div className="grid place-items-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted" />
        </div>
      ) : list.isError ? (
        <p className="rounded-2xl bg-danger/10 p-4 text-sm text-danger">{parseDbError(list.error).message}</p>
      ) : list.data.length === 0 ? (
        <p className="rounded-2xl bg-ink-2 p-8 text-center text-muted">
          {filter === "pending" ? "No hay cédulas por revisar." : "No hay clientes con ese filtro."}
        </p>
      ) : (
        <ul className="space-y-2">
          {list.data.map((c) => (
            <CustomerItem key={c.id} c={c} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} onChanged={reload} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CustomerItem({ c, open, onToggle, onChanged }: { c: CustomerRow; open: boolean; onToggle: () => void; onChanged: () => void }) {
  const blocked = Boolean(c.blocked_at);
  return (
    <li className="overflow-hidden rounded-2xl bg-ink-2">
      <button type="button" onClick={onToggle} aria-expanded={open} className="pressable flex w-full items-center gap-3 p-4 text-left">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream/5 font-extrabold">
          {(c.full_name ?? "?").charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{c.full_name || "Sin nombre"}</span>
          <span className="block truncate text-xs text-muted">
            {c.email} · {c.phone ?? "sin teléfono"}
            {c.id_number && ` · ${formatIdNumber(c.id_number)}`}
          </span>
        </span>
        {blocked && <span className="rounded-full bg-danger/15 px-2.5 py-1 text-[11px] font-bold text-danger">Bloqueado</span>}
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold", TONE[c.kyc_status])}>{KYC_LABEL[c.kyc_status]}</span>
      </button>
      {open && <CustomerDetail c={c} onChanged={onChanged} />}
    </li>
  );
}

function CustomerDetail({ c, onChanged }: { c: CustomerRow; onChanged: () => void }) {
  const [note, setNote] = useState(c.kyc_note ?? "");
  const [reason, setReason] = useState(c.blocked_reason ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [temp, setTemp] = useState<string | null>(null);
  const blocked = Boolean(c.blocked_at);

  const photo = useQuery({
    queryKey: ["kyc-photo", c.id, c.kyc_document_path],
    enabled: Boolean(c.kyc_document_path),
    staleTime: 60_000,
    queryFn: async () => {
      if (!isSupabaseConfigured) return c.kyc_photo ?? null;
      const { data, error } = await getSupabaseBrowserClient().storage.from("kyc-documents").createSignedUrl(c.kyc_document_path!, 120);
      if (error) throw error;
      return data.signedUrl;
    },
  });

  const run = async (key: string, fn: () => Promise<void>, ok: string) => {
    setBusy(key);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      onChanged();
    } catch (e) {
      setMsg({ ok: false, text: parseDbError(e).message });
    }
    setBusy(null);
  };

  const review = (approve: boolean) =>
    run(
      approve ? "approve" : "reject",
      async () => {
        if (!approve && !note.trim()) throw new Error("DAM_NOTE: Escribe el motivo del rechazo (el cliente lo verá)");
        if (!isSupabaseConfigured) return demo.demoReviewKyc(c.id, approve, note);
        const { error } = await getSupabaseBrowserClient().rpc("review_kyc", { p_profile_id: c.id, p_approve: approve, p_note: note || null });
        if (error) throw error;
      },
      approve ? "Cédula aprobada" : "Cédula rechazada",
    );

  const toggleBlock = () =>
    run(
      "block",
      async () => {
        if (!isSupabaseConfigured) return demo.demoSetBlocked(c.id, !blocked, reason);
        const { error } = await getSupabaseBrowserClient().rpc("set_customer_blocked", {
          p_profile_id: c.id,
          p_blocked: !blocked,
          p_reason: reason || null,
        });
        if (error) throw error;
      },
      blocked ? "Cliente desbloqueado" : "Cliente bloqueado: ya no puede pedir",
    );

  const tempPassword = () =>
    run(
      "pass",
      async () => {
        const digits = crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000;
        const letters = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ"[b % 24]).join("");
        const pw = `Clave-${letters}-${digits}`;
        if (!isSupabaseConfigured) await demo.demoSetTempPassword(c.id, pw);
        else {
          const r = await setPassword(c.id, pw);
          if (r.error) throw new Error("DAM_PASS: " + r.error);
        }
        setTemp(pw);
      },
      "Clave temporal creada. Pásasela por WhatsApp y pídele que la cambie en Perfil.",
    );

  return (
    <div className="space-y-4 border-t border-line p-4">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-bold">
            <IdCard className="h-4 w-4" /> Foto de la cédula
          </p>
          {!c.kyc_document_path ? (
            <p className="rounded-2xl bg-cream/5 p-6 text-center text-sm text-muted">
              {c.kyc_status === "verified" || c.kyc_status === "rejected"
                ? "La foto se borró automáticamente una semana después de revisarla."
                : "Todavía no la ha enviado."}
            </p>
          ) : photo.isPending ? (
            <div className="grid aspect-[1.58] place-items-center rounded-2xl bg-cream/5">
              <Loader2 className="h-5 w-5 animate-spin text-muted" />
            </div>
          ) : photo.data ? (
            <a href={photo.data} target="_blank" rel="noreferrer noopener" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.data} alt={`Cédula de ${c.full_name ?? "cliente"}`} className="max-h-[420px] w-full rounded-2xl bg-black object-contain" />
            </a>
          ) : (
            <p className="rounded-2xl bg-danger/10 p-4 text-sm text-danger">No se pudo cargar la foto.</p>
          )}
        </div>
        <dl className="grid grid-cols-2 content-start gap-x-3 gap-y-2 text-sm">
          <dt className="text-muted">Cédula</dt>
          <dd className="font-bold">{c.id_number ? formatIdNumber(c.id_number) : "—"}</dd>
          <dt className="text-muted">Enviada</dt>
          <dd>{dateLabel(c.kyc_submitted_at)}</dd>
          <dt className="text-muted">Cuenta creada</dt>
          <dd>{dateLabel(c.created_at)}</dd>
          <dt className="text-muted">Pedidos</dt>
          <dd>
            {c.orders_count}
            {c.orders_total > 0 && ` · ${formatPrice(c.orders_total)} entregados`}
          </dd>
          <dt className="text-muted">Último pedido</dt>
          <dd>{dateLabel(c.last_order_at)}</dd>
          <dd className="col-span-2 mt-1 text-xs text-muted">
            Compara el nombre y el número de la foto con los datos de la cuenta, y que la foto se vea real (no una captura de pantalla).
          </dd>
        </dl>
      </div>

      {c.kyc_document_path && (
        <div className="space-y-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            placeholder="Motivo si la rechazas (ej. la foto está borrosa, el nombre no coincide)"
            className="h-12 w-full rounded-2xl border border-line bg-ink px-4 text-sm outline-none focus:border-brand"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => review(true)} disabled={busy !== null || c.kyc_status === "verified"} className="bg-success text-ink">
              {busy === "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />} Aprobar
            </Button>
            <Button variant="outline" onClick={() => review(false)} disabled={busy !== null}>
              {busy === "reject" ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />} Rechazar
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2 rounded-2xl border border-line p-3">
        {!blocked && (
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={300}
            placeholder="Motivo del bloqueo (solo lo ves tú)"
            className="h-11 w-full rounded-xl border border-line bg-ink px-3 text-sm outline-none focus:border-brand"
          />
        )}
        {blocked && c.blocked_reason && <p className="text-sm text-muted">Motivo: {c.blocked_reason}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button variant={blocked ? "outline" : "danger"} onClick={toggleBlock} disabled={busy !== null}>
            {busy === "block" ? <Loader2 className="h-4 w-4 animate-spin" /> : blocked ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
            {blocked ? "Desbloquear" : "Bloquear"}
          </Button>
          <Button variant="outline" onClick={tempPassword} disabled={busy !== null}>
            {busy === "pass" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Clave temporal
          </Button>
        </div>
      </div>

      {temp && (
        <div className="flex items-center gap-2 rounded-2xl bg-cream/5 p-3">
          <code className="flex-1 font-mono text-lg font-bold">{temp}</code>
          <button
            type="button"
            aria-label="Copiar clave"
            onClick={() => navigator.clipboard?.writeText(temp)}
            className="pressable grid h-10 w-10 place-items-center rounded-full bg-cream/5"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
      )}
      {msg && (
        <p role="status" className={cn("rounded-2xl px-4 py-3 text-sm font-semibold", msg.ok ? "bg-success/15 text-success" : "bg-danger/10 text-danger")}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
