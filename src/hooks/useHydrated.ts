"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true solo en el navegador: evita diferencias de hidratación con datos de localStorage */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
