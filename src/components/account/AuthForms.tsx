"use client";
import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/hooks/useAccount";
import { requestPasswordReset, resendConfirmation, signIn, signUp, updatePassword } from "@/lib/account/api";
import { passwordProblem } from "@/lib/account/types";
import { parseDbError } from "@/lib/errors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Captcha, captchaEnabled, type CaptchaHandle } from "./Captcha";
import { AuthShell, Field, FormError, FormNote, PasswordField, safeNext } from "./fields";

const withNext = (path: string, next?: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);

function useCaptcha() {
  const ref = useRef<CaptchaHandle>(null);
  const [token, setToken] = useState<string | null>(null);
  return {
    node: <Captcha ref={ref} onToken={setToken} />,
    token: token ?? undefined,
    missing: captchaEnabled && !token,
    reset: () => ref.current?.reset(),
  };
}

// -----------------------------------------------------------------------------
// Entrar
// -----------------------------------------------------------------------------
export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const router = useRouter();
  const { refresh } = useAccount();
  const captcha = useCaptcha();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resent, setResent] = useState(false);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (captcha.missing) return setError("Marca la casilla de verificación");
    setPending(true);
    setError(null);
    try {
      await signIn(email, password, captcha.token);
      await refresh();
      router.replace(safeNext(next));
      router.refresh();
    } catch (err) {
      const { code, message } = parseDbError(err);
      setUnconfirmed(code === "DAM_EMAIL_NOT_CONFIRMED");
      setError(message);
      captcha.reset();
      setPending(false);
    }
  };

  const resend = async () => {
    try {
      await resendConfirmation(email, captcha.token);
      setResent(true);
    } catch (err) {
      setError(parseDbError(err).message);
    }
    captcha.reset();
  };

  return (
    <AuthShell title="Entrar" subtitle="Con tu cuenta pides en un toque y ves tus pedidos en cualquier teléfono.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {notice && <FormNote tone="success">{notice}</FormNote>}
        <Field label="Correo" name="email" type="email" autoComplete="email" inputMode="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
        <PasswordField label="Contraseña" name="password" autoComplete="current-password" required
          value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        <div className="-mt-1 text-right">
          <Link href={withNext("/recuperar", next)} className="text-sm font-bold text-cream underline-offset-4 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        {captcha.node}
        <FormError>{error}</FormError>
        {unconfirmed && !resent && (
          <Button type="button" variant="outline" className="w-full" onClick={resend}>
            Reenviar el correo de confirmación
          </Button>
        )}
        {resent && <FormNote tone="success">Te reenviamos el enlace. Revisa también la carpeta de spam.</FormNote>}
        <Button type="submit" size="lg" className="w-full" disabled={pending || !email || !password}>
          {pending && <Loader2 className="h-5 w-5 animate-spin" />} Entrar
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        ¿No tienes cuenta?{" "}
        <Link href={withNext("/registro", next)} className="font-bold text-cream underline">
          Créala aquí
        </Link>
      </p>
      {!isSupabaseConfigured && (
        <p className="mt-4 text-center text-xs text-muted">Modo demo: las cuentas se guardan solo en este navegador.</p>
      )}
    </AuthShell>
  );
}

// -----------------------------------------------------------------------------
// Crear cuenta
// -----------------------------------------------------------------------------
type SignUpField = "full_name" | "phone" | "email" | "password";

export function SignUpForm({ next }: { next?: string }) {
  const router = useRouter();
  const { refresh } = useAccount();
  const captcha = useCaptcha();
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<SignUpField, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const set = (k: SignUpField, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<SignUpField, string>> = {};
    if (form.full_name.trim().length < 3) e.full_name = "Escribe tu nombre y apellido";
    if (form.phone.replace(/\D/g, "").length < 10) e.phone = "Escribe tu número completo, ej. 0414-1234567";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = "Escribe un correo válido";
    const pw = passwordProblem(form.password, form.email);
    if (pw) e.password = pw;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    if (captcha.missing) return setError("Marca la casilla de verificación");
    setPending(true);
    try {
      const { needsConfirmation } = await signUp({ ...form, captchaToken: captcha.token });
      if (needsConfirmation) {
        setSentTo(form.email.trim().toLowerCase());
        setPending(false);
        return;
      }
      await refresh();
      router.replace(withNext("/cuenta/verificar", next));
    } catch (err) {
      setError(parseDbError(err).message);
      setPending(false);
    }
    captcha.reset();
  };

  if (sentTo) {
    return (
      <AuthShell title="Revisa tu correo">
        <div className="space-y-4">
          <MailCheck className="h-12 w-12 text-success" />
          <p className="text-muted">
            Te enviamos un enlace a <b className="text-cream">{sentTo}</b>. Ábrelo desde este teléfono para activar tu cuenta y seguir
            con tu pedido.
          </p>
          <FormNote>¿No llega? Espera un minuto y revisa la carpeta de spam o promociones.</FormNote>
          {captcha.node}
          {resent ? (
            <FormNote tone="success">Listo, te lo reenviamos.</FormNote>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={async () => {
                try {
                  await resendConfirmation(sentTo, captcha.token);
                  setResent(true);
                } catch (err) {
                  setError(parseDbError(err).message);
                }
                captcha.reset();
              }}
            >
              Reenviar el correo
            </Button>
          )}
          <FormError>{error}</FormError>
          <Link href={withNext("/entrar", next)} className="block text-center text-sm font-bold text-cream underline">
            Ya lo confirmé: entrar
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Crear cuenta" subtitle="Toma un minuto. Después te pediremos la foto de tu cédula para proteger a todos.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Nombre y apellido" name="name" autoComplete="name" required maxLength={120}
          value={form.full_name} onChange={(e) => set("full_name", e.target.value)} error={errors.full_name} placeholder="María Pérez" />
        <Field label="Teléfono (WhatsApp)" name="tel" type="tel" autoComplete="tel" inputMode="tel" required maxLength={20}
          value={form.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} placeholder="0414-1234567"
          hint="El repartidor y el negocio te escriben aquí si hace falta." />
        <Field label="Correo" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254}
          value={form.email} onChange={(e) => set("email", e.target.value)} error={errors.email} placeholder="tu@correo.com" />
        <PasswordField label="Contraseña" name="new-password" autoComplete="new-password" required maxLength={72}
          value={form.password} onChange={(e) => set("password", e.target.value)} error={errors.password}
          hint="Mínimo 8 caracteres, con letras y números." />
        {captcha.node}
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="h-5 w-5 animate-spin" />} Crear cuenta
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href={withNext("/entrar", next)} className="font-bold text-cream underline">
          Entra aquí
        </Link>
      </p>
    </AuthShell>
  );
}

// -----------------------------------------------------------------------------
// Recuperar contraseña
// -----------------------------------------------------------------------------
export function ForgotPasswordForm({ next }: { next?: string }) {
  const router = useRouter();
  const captcha = useCaptcha();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("Escribe un correo válido");
    if (captcha.missing) return setError("Marca la casilla de verificación");
    setPending(true);
    setError(null);
    try {
      await requestPasswordReset(email, captcha.token);
      if (!isSupabaseConfigured) {
        router.replace(withNext("/nueva-clave", next));
        return;
      }
      setSent(true);
    } catch (err) {
      setError(parseDbError(err).message);
    }
    captcha.reset();
    setPending(false);
  };

  return (
    <AuthShell title="Recuperar contraseña" subtitle="Te enviamos un enlace a tu correo para que pongas una nueva.">
      {sent ? (
        <div className="space-y-4">
          <FormNote tone="success">
            Si hay una cuenta con <b>{email.trim().toLowerCase()}</b>, te llegará un correo en unos minutos. Ábrelo desde este teléfono.
          </FormNote>
          <FormNote>¿No llega? Revisa spam o promociones. Si sigue sin llegar, escríbenos por WhatsApp y te ayudamos.</FormNote>
          <Link href={withNext("/entrar", next)} className="block text-center text-sm font-bold text-cream underline">
            Volver a entrar
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Correo de tu cuenta" name="email" type="email" autoComplete="email" inputMode="email" required
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
          {captcha.node}
          <FormError>{error}</FormError>
          <Button type="submit" size="lg" className="w-full" disabled={pending || !email}>
            {pending && <Loader2 className="h-5 w-5 animate-spin" />} Enviar enlace
          </Button>
          <Link href={withNext("/entrar", next)} className="block pt-2 text-center text-sm font-bold text-cream underline">
            Volver
          </Link>
        </form>
      )}
    </AuthShell>
  );
}

// -----------------------------------------------------------------------------
// Nueva contraseña (llega desde el enlace del correo, ya con sesión)
// -----------------------------------------------------------------------------
export function NewPasswordForm({ next }: { next?: string }) {
  const router = useRouter();
  const { account, loading } = useAccount();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!loading && !account) {
    return (
      <AuthShell title="El enlace venció">
        <FormNote tone="warning">Los enlaces sirven una sola vez y por poco tiempo. Pide uno nuevo.</FormNote>
        <Link href="/recuperar" className="mt-6 block text-center font-bold text-cream underline">
          Pedir otro enlace
        </Link>
      </AuthShell>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = passwordProblem(password, account?.email);
    if (p) return setError(p);
    setPending(true);
    setError(null);
    try {
      await updatePassword(password);
      router.replace(safeNext(next, "/perfil?clave=1"));
    } catch (err) {
      setError(parseDbError(err).message);
      setPending(false);
    }
  };

  return (
    <AuthShell title="Nueva contraseña" subtitle={account ? <>Para la cuenta <b className="text-cream">{account.email}</b>.</> : undefined}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <PasswordField label="Nueva contraseña" name="new-password" autoComplete="new-password" required maxLength={72}
          value={password} onChange={(e) => setPassword(e.target.value)} hint="Mínimo 8 caracteres, con letras y números." autoFocus />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={pending || loading || !password}>
          {pending && <Loader2 className="h-5 w-5 animate-spin" />} Guardar contraseña
        </Button>
      </form>
    </AuthShell>
  );
}
