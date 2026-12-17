"use client";
import { Clock, IdCard, Lock, UserRound } from "lucide-react";
import Link from "next/link";
import type { CustomerAccount, KycMode } from "@/lib/account/types";

const btn = "pressable inline-flex h-14 w-full items-center justify-center rounded-full px-6 font-bold";

/** Lo que ve el cliente en el checkout si todavía no puede pedir (sin cuenta, sin cédula, bloqueado) */
export function AccountGate({ account, mode, next }: { account: CustomerAccount | null; mode: KycMode; next: string }) {
  const q = `?next=${encodeURIComponent(next)}`;

  if (!account) {
    return (
      <Card icon={UserRound} title="Entra para hacer tu pedido">
        <p>Tu carrito queda guardado. Con tu cuenta ves tus pedidos en cualquier teléfono y la próxima vez pides en un toque.</p>
        <div className="mt-6 space-y-3">
          <Link href={`/registro${q}`} className={`${btn} bg-brand text-on-brand`}>
            Crear cuenta
          </Link>
          <Link href={`/entrar${q}`} className={`${btn} border border-line text-cream`}>
            Ya tengo cuenta: entrar
          </Link>
        </div>
      </Card>
    );
  }

  if (account.blocked) {
    return (
      <Card icon={Lock} title="Tu cuenta está bloqueada">
        <p>No puedes hacer pedidos por ahora. Si crees que es un error, escríbenos por WhatsApp.</p>
      </Card>
    );
  }

  if (account.kyc_status === "pending" && mode === "approved") {
    return (
      <Card icon={Clock} title="Estamos revisando tu cédula">
        <p>Te avisamos apenas esté lista. Tu carrito queda guardado.</p>
      </Card>
    );
  }

  return (
    <Card icon={IdCard} title={account.kyc_status === "rejected" ? "Vuelve a enviar tu cédula" : "Falta un paso: tu cédula"}>
      <p>
        {account.kyc_status === "rejected"
          ? account.kyc_note ?? "No pudimos verificarla. Envía una foto más clara."
          : "Para cuidar a los negocios y repartidores, cada cliente se identifica una sola vez con la foto de su cédula."}
      </p>
      <Link href={`/cuenta/verificar${q}`} className={`${btn} mt-6 bg-brand text-on-brand`}>
        Subir foto de la cédula
      </Link>
    </Card>
  );
}

function Card({ icon: Icon, title, children }: { icon: typeof Lock; title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-md px-6 py-16 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand/15 text-brand">
        <Icon className="h-8 w-8" />
      </span>
      <h2 className="mt-5 text-2xl font-extrabold">{title}</h2>
      <div className="mt-2 text-muted">{children}</div>
    </section>
  );
}
