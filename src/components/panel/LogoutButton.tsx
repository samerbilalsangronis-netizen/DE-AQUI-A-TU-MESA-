"use client";
import { LogOut } from "lucide-react";
import { useRef } from "react";
import { disablePush } from "@/lib/push/client";

/** Cerrar sesión: antes, este teléfono deja de recibir los avisos de esa cuenta */
export function LogoutButton() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef(false);
  return (
    <form
      ref={form}
      action="/auth/signout"
      method="post"
      onSubmit={(e) => {
        if (done.current) return;
        e.preventDefault();
        done.current = true;
        Promise.race([disablePush({ kind: "user" }), new Promise((r) => setTimeout(r, 2500))]).finally(() => form.current?.requestSubmit());
      }}
    >
      <button className="pressable grid h-12 w-12 place-items-center rounded-full text-muted hover:bg-cream/5 hover:text-cream" aria-label="Cerrar sesión">
        <LogOut className="h-5 w-5" />
      </button>
    </form>
  );
}
