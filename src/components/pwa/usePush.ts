"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { parseDbError } from "@/lib/errors";
import { currentPushState, disablePush, enablePush, pushMode, syncPush, type PushOwner, type PushState } from "@/lib/push/client";

/**
 * Estado de los avisos en este teléfono y acciones para activarlos.
 * `owner` null = todavía no se sabe a nombre de quién (no hace nada).
 */
export function usePush(owner: PushOwner | null) {
  const [state, setState] = useState<PushState | "loading">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = owner ? (owner.kind === "user" ? "user" : `${owner.code}:${owner.token}`) : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableOwner = useMemo(() => owner, [key]);

  useEffect(() => {
    if (!stableOwner) return;
    let alive = true;
    currentPushState().then((s) => {
      if (!alive) return;
      setState(s);
      if (s === "on") syncPush(stableOwner);
    });
    return () => {
      alive = false;
    };
  }, [stableOwner]);

  const enable = useCallback(async () => {
    if (!stableOwner) return "unsupported" as PushState;
    setBusy(true);
    setError(null);
    try {
      const s = await enablePush(stableOwner);
      setState(s);
      return s;
    } catch (e) {
      setError(parseDbError(e).message);
      return "default" as PushState;
    } finally {
      setBusy(false);
    }
  }, [stableOwner]);

  const disable = useCallback(async () => {
    if (!stableOwner) return;
    setBusy(true);
    await disablePush(stableOwner);
    setBusy(false);
    setState("default");
  }, [stableOwner]);

  return {
    state,
    busy,
    error,
    enable,
    disable,
    mode: pushMode(),
    /** ¿Debe la página mostrar avisos locales? (en modo push ya llegan del servidor) */
    localNotices: pushMode() === "local" || state !== "on",
  };
}
