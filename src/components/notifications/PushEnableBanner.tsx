"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_NAME } from "@/lib/constants";
import {
  isIOSDevice,
  isMobileBrowser,
  isPushApiSupported,
  isStandaloneDisplay,
  registerPushServiceWorker,
  subscribeUserToPush,
} from "@/lib/push/browser";

const DISMISS_KEY = "ts_push_banner_dismiss_v2";
const LEGACY_DISMISS_KEYS = ["ts_push_banner_dismiss_v1"] as const;
const DISMISS_MS = 7 * 86400000;

function clearLegacyDismiss(): void {
  try {
    for (const key of LEGACY_DISMISS_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    /* ignore */
  }
}

function isDismissed(): boolean {
  try {
    clearLegacyDismiss();
    const t = parseInt(localStorage.getItem(DISMISS_KEY) || "", 10);
    return t > 0 && Date.now() - t < DISMISS_MS;
  } catch {
    return false;
  }
}

async function needsPushOptIn(): Promise<boolean> {
  if (!isPushApiSupported()) return false;
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "denied") return false;
  if (Notification.permission === "default") return true;
  try {
    await registerPushServiceWorker();
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.getSubscription();
    return !sub;
  } catch {
    return Notification.permission === "default";
  }
}

export function PushEnableBanner({ userId }: { userId: string | null }) {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hide = useCallback((persist: boolean) => {
    if (persist) {
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
    }
    setClosing(true);
    window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 280);
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) {
      setVisible(false);
      return;
    }
    if (!isMobileBrowser()) {
      setVisible(false);
      return;
    }
    if (isIOSDevice() && !isStandaloneDisplay()) {
      setVisible(false);
      return;
    }
    if (!isPushApiSupported()) {
      setVisible(false);
      return;
    }
    if (isDismissed()) {
      setVisible(false);
      return;
    }
    const needs = await needsPushOptIn();
    setVisible(needs);
  }, [userId]);

  useEffect(() => {
    void refresh();
    const t1 = window.setTimeout(() => void refresh(), 800);
    const t2 = window.setTimeout(() => void refresh(), 2500);

    function onShow() {
      void refresh();
    }
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onShow);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [refresh]);

  async function onEnable() {
    setBusy(true);
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setError("No se ha concedido el permiso.");
        setBusy(false);
        await refresh();
        return;
      }
      await subscribeUserToPush();
      hide(true);
    } catch {
      setError("No se pudieron activar los avisos.");
      setBusy(false);
    }
  }

  if (!visible) return null;

  return (
    <aside
      aria-label={`Activar avisos de ${APP_NAME}`}
      className={["ts-pwa-banner ts-push-banner", closing ? "ts-pwa-banner--out" : ""].join(
        " ",
      )}
    >
      <div className="ts-pwa-txt">
        <strong>Avisos en el móvil</strong>
        <span>
          {error ??
            "Entérate de reservas y mensajes aunque no tengas la App abierta."}
        </span>
      </div>
      <button
        type="button"
        className="ts-pwa-btn"
        disabled={busy}
        onClick={() => void onEnable()}
      >
        {busy ? "Activando…" : "Activar"}
      </button>
      <button
        type="button"
        className="ts-pwa-close"
        onClick={() => hide(true)}
        aria-label="Cerrar"
      >
        &times;
      </button>
    </aside>
  );
}
