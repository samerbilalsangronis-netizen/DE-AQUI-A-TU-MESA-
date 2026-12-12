"use client";
/**
 * Web Push en el navegador: registro del service worker, suscripción (VAPID) y avisos locales.
 * La suscripción se guarda con la RPC save_push_subscription (a nombre del usuario con sesión,
 * o del pedido si es un cliente invitado con su código y token).
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** Push real (Supabase + VAPID). Si no, "local": avisos solo mientras la app está abierta o en segundo plano */
export const pushMode = (): "push" | "local" => (isSupabaseConfigured && VAPID_PUBLIC_KEY ? "push" : "local");

export type PushOwner = { kind: "user" } | { kind: "order"; code: string; token: string };

export const isIOS = () =>
  typeof navigator !== "undefined" &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

export const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

export const notificationsSupported = () => typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
export const pushSupported = () => notificationsSupported() && "PushManager" in window;

/** En iPhone las notificaciones solo existen con la app instalada en la pantalla de inicio (iOS 16.4+) */
export const needsInstallForPush = () => isIOS() && !isStandalone();

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

async function readyRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  const reg = (await navigator.serviceWorker.getRegistration()) ?? (await registerServiceWorker());
  if (!reg) return null;
  return navigator.serviceWorker.ready;
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function save(sub: PushSubscription, owner: PushOwner) {
  const json = sub.toJSON();
  const sb = getSupabaseBrowserClient();
  const { error } = await sb.rpc("save_push_subscription", {
    p_endpoint: json.endpoint,
    p_keys: json.keys,
    p_user_agent: navigator.userAgent,
    p_order_code: owner.kind === "order" ? owner.code : null,
    p_tracking_token: owner.kind === "order" ? owner.token : null,
  });
  if (error) throw error;
}

export type PushState = "unsupported" | "needs-install" | "default" | "denied" | "on";

/** Estado actual sin preguntar nada al usuario */
export async function currentPushState(): Promise<PushState> {
  if (!notificationsSupported()) return needsInstallForPush() ? "needs-install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  if (Notification.permission !== "granted") return "default";
  if (pushMode() === "local") return "on";
  const reg = await readyRegistration();
  const sub = await reg?.pushManager.getSubscription();
  return sub ? "on" : "default";
}

/** Pide permiso y se suscribe. Debe llamarse desde un toque. */
export async function enablePush(owner: PushOwner): Promise<PushState> {
  if (needsInstallForPush()) return "needs-install";
  if (!notificationsSupported()) return "unsupported";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return perm === "denied" ? "denied" : "default";
  if (pushMode() === "local") return "on";
  const reg = await readyRegistration();
  if (!reg) return "unsupported";
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }));
  await save(sub, owner);
  return "on";
}

/** Vuelve a guardar la suscripción existente (el navegador puede renovarla) */
export async function syncPush(owner: PushOwner) {
  if (pushMode() !== "push" || !pushSupported() || Notification.permission !== "granted") return;
  const reg = await readyRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (sub) await save(sub, owner).catch(() => {});
}

/** Deja de recibir avisos en este teléfono (para ese usuario o ese pedido) */
export async function disablePush(owner: PushOwner) {
  if (pushMode() !== "push" || !pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await getSupabaseBrowserClient()
    .rpc("delete_push_subscription", {
      p_endpoint: sub.endpoint,
      p_order_code: owner.kind === "order" ? owner.code : null,
      p_tracking_token: owner.kind === "order" ? owner.token : null,
    })
    .then(
      () => {},
      () => {},
    );
  // Un usuario del panel que cierra sesión: el teléfono deja de estar suscrito
  if (owner.kind === "user") await sub.unsubscribe().catch(() => {});
}

export interface LocalNotice {
  title: string;
  body: string;
  url: string;
  tag?: string;
  requireInteraction?: boolean;
}

/**
 * Aviso del sistema mientras la app está abierta (o en otra pestaña). En Android `new Notification()`
 * no existe: se pide al service worker que lo muestre.
 */
export async function notifyLocal(n: LocalNotice) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker.getRegistration();
  if (reg?.active) {
    reg.active.postMessage({ type: "notify", data: n });
    return;
  }
  try {
    new Notification(n.title, { body: n.body, tag: n.tag, requireInteraction: n.requireInteraction, icon: "/icons/icon-192.png" });
  } catch {
    /* sin soporte */
  }
}
