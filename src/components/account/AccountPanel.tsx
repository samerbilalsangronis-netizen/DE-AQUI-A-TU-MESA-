"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Clock, IdCard, KeyRound, Loader2, LogOut, MapPin, Pencil, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/hooks/useAccount";
import { deleteAddress, listAddresses, signOut, updateProfile } from "@/lib/account/api";
import { formatIdNumber, KYC_LABEL, type KycStatus } from "@/lib/account/types";
import { parseDbError } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { useMyOrders, useSavedCustomer } from "@/stores/myOrders";
import { Field, FormError, FormNote } from "./fields";

const KYC_TONE: Record<KycStatus, string> = {
  none: "bg-warning/15 text-warning",
  pending: "bg-warning/15 text-warning",
  verified: "bg-success/15 text-success",
  rejected: "bg-danger/15 text-danger",
};
const KYC_ICON: Record<KycStatus, typeof IdCard> = { none: IdCard, pending: Clock, verified: BadgeCheck, rejected: XCircle };

/** Cuenta del cliente en /perfil: datos, cédula, direcciones, contraseña y salir */
export function AccountPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const { account, loading, refresh } = useAccount();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const addresses = useQuery({ queryKey: ["addresses", account?.id], queryFn: listAddresses, enabled: Boolean(account) });

  if (loading) {
    return (
      <div className="grid place-items-center rounded-[22px] bg-ink-2 py-10">
        <Loader2 className="h-6 w-6 animate-spin text-muted" />
      </div>
    );
  }

  if (!account) {
    return (
      <section className="rounded-[22px] bg-ink-2 p-5">
        <p className="text-lg font-extrabold">Entra a tu cuenta</p>
        <p className="mt-1 text-sm text-muted">Necesitas una cuenta para pedir. Tus pedidos y direcciones quedan guardados en cualquier teléfono.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href="/registro" className="pressable inline-flex h-12 items-center justify-center rounded-full bg-brand font-bold text-on-brand">
            Crear cuenta
          </Link>
          <Link href="/entrar" className="pressable inline-flex h-12 items-center justify-center rounded-full border border-line font-bold">
            Entrar
          </Link>
        </div>
      </section>
    );
  }

  const Icon = KYC_ICON[account.kyc_status];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.full_name.trim().length < 3) return setError("Escribe tu nombre y apellido");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Escribe tu número completo");
    setSaving(true);
    setError(null);
    try {
      await updateProfile(form);
      await refresh();
      setEditing(false);
    } catch (err) {
      setError(parseDbError(err).message);
    }
    setSaving(false);
  };

  const leave = async () => {
    setLeaving(true);
    await signOut();
    // Teléfono compartido: al salir no quedan pedidos ni datos de esta cuenta
    useMyOrders.getState().clearAll();
    useSavedCustomer.getState().clear();
    qc.clear();
    router.replace("/");
    router.refresh();
  };

  return (
    <section className="space-y-3">
      {params.get("clave") && <FormNote tone="success">Contraseña cambiada.</FormNote>}
      <div className="rounded-[22px] bg-ink-2 p-5">
        {editing ? (
          <form onSubmit={save} className="space-y-3" noValidate>
            <Field label="Nombre y apellido" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} autoComplete="name" maxLength={120} />
            <Field label="Teléfono (WhatsApp)" type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} autoComplete="tel" maxLength={20} />
            <FormError>{error}</FormError>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex items-start gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/15 text-lg font-extrabold text-brand">
              {account.full_name.charAt(0).toUpperCase() || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-extrabold">{account.full_name || "Sin nombre"}</p>
              <p className="truncate text-sm text-muted">{account.email}</p>
              <p className="text-sm text-muted">{account.phone}</p>
            </div>
            <button
              type="button"
              aria-label="Editar mis datos"
              onClick={() => {
                setForm({ full_name: account.full_name, phone: account.phone });
                setEditing(true);
              }}
              className="pressable grid h-11 w-11 place-items-center rounded-full bg-cream/5"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Link
        href="/cuenta/verificar"
        className="pressable flex items-center gap-3 rounded-[22px] bg-ink-2 px-4 py-4"
      >
        <Icon className={cn("h-5 w-5", account.kyc_status === "verified" ? "text-success" : account.kyc_status === "rejected" ? "text-danger" : "text-warning")} />
        <span className="flex-1">
          <b className="block">Cédula</b>
          <span className="text-sm text-muted">
            {account.id_number ? formatIdNumber(account.id_number) : "Súbela para poder pedir"}
          </span>
        </span>
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", KYC_TONE[account.kyc_status])}>{KYC_LABEL[account.kyc_status]}</span>
      </Link>
      {account.blocked && <FormNote tone="warning">Tu cuenta está bloqueada. Escríbenos por WhatsApp si crees que es un error.</FormNote>}

      <div className="rounded-[22px] bg-ink-2 p-4">
        <p className="mb-2 flex items-center gap-2 font-bold">
          <MapPin className="h-5 w-5 text-brand" /> Mis direcciones
        </p>
        {addresses.isPending ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted" />
        ) : (addresses.data ?? []).length === 0 ? (
          <p className="text-sm text-muted">Se guardan solas cuando haces un pedido.</p>
        ) : (
          <ul className="divide-y divide-line">
            {addresses.data!.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <b className="block text-sm">{a.label}</b>
                  <span className="block truncate text-sm text-muted">{a.address}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Borrar ${a.label}`}
                  onClick={async () => {
                    await deleteAddress(a.id).catch(() => {});
                    qc.invalidateQueries({ queryKey: ["addresses", account.id] });
                  }}
                  className="pressable grid h-10 w-10 place-items-center rounded-full text-muted hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/nueva-clave?next=/perfil?clave=1" className="pressable inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-bold">
          <KeyRound className="h-4 w-4" /> Cambiar contraseña
        </Link>
        <Button variant="outline" onClick={leave} disabled={leaving} className="text-sm">
          {leaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />} Salir
        </Button>
      </div>
    </section>
  );
}
