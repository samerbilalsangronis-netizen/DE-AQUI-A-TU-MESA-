"use client";
import { BadgeCheck, Camera, Clock, IdCard, Loader2, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/hooks/useAccount";
import { submitKyc } from "@/lib/account/api";
import { canOrder, formatIdNumber, normalizeIdNumber } from "@/lib/account/types";
import { parseDbError } from "@/lib/errors";
import { AuthShell, Field, FormError, FormNote, safeNext } from "./fields";

const MAX_BYTES = 15 * 1024 * 1024;

/** Verificación de identidad: número de cédula + foto (obligatoria). La revisa el admin. */
export function KycForm({ next }: { next?: string }) {
  const router = useRouter();
  const { account, mode, loading, refresh } = useAccount();
  const [idNumber, setIdNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(false);

  useEffect(() => {
    if (!loading && !account) router.replace(`/entrar?next=${encodeURIComponent(`/cuenta/verificar${next ? `?next=${encodeURIComponent(next)}` : ""}`)}`);
  }, [loading, account, next, router]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (loading || !account) {
    return (
      <AuthShell title="Verifica tu cuenta">
        <Loader2 className="h-8 w-8 animate-spin text-muted" />
      </AuthShell>
    );
  }

  const goOn = safeNext(next, "/");
  const status = account.kyc_status;

  if (account.blocked) {
    return (
      <AuthShell title="Cuenta bloqueada">
        <FormNote tone="warning">Tu cuenta está bloqueada. Si crees que es un error, escríbenos por WhatsApp.</FormNote>
      </AuthShell>
    );
  }

  if ((status === "pending" || status === "verified") && !retry) {
    const ready = canOrder(account, mode);
    return (
      <AuthShell title={status === "verified" ? "Cuenta verificada" : "Cédula enviada"}>
        <div className="space-y-4">
          {status === "verified" ? <BadgeCheck className="h-12 w-12 text-success" /> : <Clock className="h-12 w-12 text-warning" />}
          <p className="text-muted">
            Cédula <b className="text-cream">{formatIdNumber(account.id_number)}</b>.{" "}
            {status === "verified"
              ? "Ya está verificada."
              : ready
                ? "La revisaremos pronto. Mientras tanto ya puedes pedir."
                : "La estamos revisando. Te avisamos apenas esté lista para que puedas pedir."}
          </p>
          {ready ? (
            <Button size="lg" className="w-full" onClick={() => router.replace(goOn)}>
              {next ? "Seguir con mi pedido" : "Ir al inicio"}
            </Button>
          ) : (
            <Link href="/" className="block text-center font-bold text-cream underline">
              Volver al inicio
            </Link>
          )}
        </div>
      </AuthShell>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = normalizeIdNumber(idNumber);
    if (!id) return setError("Escribe tu cédula, por ejemplo V-12345678");
    if (!file) return setError("Toma o sube la foto de tu cédula");
    setPending(true);
    setError(null);
    try {
      await submitKyc(id, file);
      await refresh();
      setRetry(false);
    } catch (err) {
      setError(parseDbError(err).message);
    }
    setPending(false);
  };

  return (
    <AuthShell
      title="Verifica tu cuenta"
      subtitle="Para cuidar a los negocios y repartidores, cada cliente se identifica una sola vez con su cédula."
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        {status === "rejected" && (
          <p role="alert" className="flex gap-3 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
            <XCircle className="h-5 w-5 shrink-0" />
            <span>
              <b>No pudimos verificar tu cédula.</b> {account.kyc_note ?? "Envía una foto más clara."}
            </span>
          </p>
        )}
        <Field label="Número de cédula" name="id_number" inputMode="text" autoComplete="off" required maxLength={14}
          value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="V-12345678" />

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">Foto de la cédula (por delante)</span>
          <label className="pressable relative grid aspect-[1.58] cursor-pointer place-items-center overflow-hidden rounded-[22px] border-2 border-dashed border-line bg-ink-2 text-center">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Foto de tu cédula" className="h-full w-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-2 px-6 text-sm text-muted">
                <IdCard className="h-10 w-10 text-cream" />
                <b className="text-cream">Toca para tomar la foto</b>
                Que se lean bien tu nombre, tu número y tu cara.
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="absolute inset-0 opacity-0"
              aria-label="Foto de la cédula"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (!f.type.startsWith("image/")) return setError("Debe ser una foto (JPG o PNG)");
                if (f.size > MAX_BYTES) return setError("La foto es muy pesada (máx. 15 MB)");
                setError(null);
                setFile(f);
              }}
            />
          </label>
          {preview && (
            <p className="mt-2 flex items-center gap-2 text-xs text-muted">
              <Camera className="h-4 w-4" /> Toca la foto para cambiarla.
            </p>
          )}
        </div>

        <ul className="space-y-2 text-sm text-muted">
          <li className="flex gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0 text-success" />
            Solo la ve el administrador para verificar tu identidad. No la ven los negocios ni los repartidores.
          </li>
          <li className="flex gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0 text-success" />
            Le quitamos los datos ocultos de la foto (como la ubicación) antes de enviarla.
          </li>
        </ul>

        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="h-5 w-5 animate-spin" />} Enviar cédula
        </Button>
        {status === "pending" && (
          <button type="button" className="block w-full text-center text-sm font-bold text-muted underline" onClick={() => setRetry(false)}>
            Cancelar
          </button>
        )}
      </form>
    </AuthShell>
  );
}
