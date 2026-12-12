import { useSyncExternalStore } from "react";
const sub = (cb: () => void) => { window.addEventListener("hashchange", cb); return () => window.removeEventListener("hashchange", cb); };
export function usePathname(): string {
  const h = useSyncExternalStore(sub, () => location.hash, () => "");
  const p = h.replace(/^#/, "").split("?")[0];
  return !p || p === "inicio" ? "/" : `/${p}`;
}
export function useRouter() { return { push: (h: string) => (location.hash = h.replace(/^\//, "")), replace: (h: string) => (location.hash = h.replace(/^\//, "")), back: () => history.back(), refresh: () => {} }; }
export function notFound(): never { throw new Error("not found"); }
export function useSearchParams() { return new URLSearchParams(location.hash.split("?")[1] ?? ""); }
