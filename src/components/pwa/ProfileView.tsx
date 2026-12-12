"use client";
import { Bell, ChevronRight, Receipt, Search, WifiOff } from "lucide-react";
import Link from "next/link";
import { InstallCard, useInstall } from "./Install";

/** Perfil (sin cuentas de cliente todavía): instalar la app y accesos rápidos */
export function ProfileView() {
  const { platform } = useInstall();
  return (
    <main className="mx-auto max-w-md space-y-5 px-4 py-8">
      <h1 className="display text-5xl">Perfil</h1>
      <InstallCard
        title={platform === "ios" ? "Agrégala a tu iPhone" : "Instala la app"}
        text="Queda en tu pantalla de inicio, abre al instante y te avisa cuando tu pedido sale."
      />
      {platform === "installed" && (
        <p className="rounded-[22px] bg-success/15 px-4 py-3 text-sm font-bold text-success">Estás usando la app instalada. ¡Gracias!</p>
      )}
      <ul className="divide-y divide-line overflow-hidden rounded-[22px] bg-ink-2">
        {[
          { href: "/pedidos", icon: Receipt, label: "Mis pedidos", text: "Seguimiento y repetir un pedido" },
          { href: "/buscar", icon: Search, label: "Buscar", text: "Productos de todos los negocios" },
        ].map(({ href, icon: Icon, label, text }) => (
          <li key={href}>
            <Link href={href} className="pressable flex items-center gap-3 px-4 py-4">
              <Icon className="h-5 w-5 text-brand" />
              <span className="flex-1">
                <b className="block">{label}</b>
                <span className="text-sm text-muted">{text}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-3 rounded-[22px] border border-line p-4 text-sm text-muted">
        <p className="flex gap-3">
          <Bell className="h-5 w-5 shrink-0 text-cream" />
          <span>
            <b className="text-cream">Avisos de tu pedido:</b> actívalos en la pantalla de seguimiento después de pedir. No necesitas cuenta.
          </span>
        </p>
        <p className="flex gap-3">
          <WifiOff className="h-5 w-5 shrink-0 text-cream" />
          <span>
            <b className="text-cream">Sin señal:</b> tu carrito y tus pedidos quedan guardados en este teléfono.
          </span>
        </p>
      </div>
      <p className="text-center text-xs text-muted">Pronto: tus datos y direcciones guardadas para pedir en un toque.</p>
    </main>
  );
}
