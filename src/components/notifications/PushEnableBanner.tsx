"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import {
  isIOSDevice,
  isMobileBrowser,
  isPushApiSupported,
  isStandaloneDisplay,
  registerPushServiceWorker,
  subscribeUserToPush,
} from "@/lib/push/browser";
import {
  TS_INSTALL_GUIDE_CLOSED,
  TS_INSTALL_GUIDE_OPEN,
} from "@/components/pwa/PwaIosInstallGuide";

const DISMISS_KEY = "ts_push_banner_dismiss_v3";
const LEGACY_DISMISS_KEYS = [
  "ts_push_banner_dismiss_v1",
  "ts_push_banner_dismiss_v2",
] as const;
const DISMISS_MS = 7 * 86400000;

export const TS_OPEN_INSTALL_GUIDE = "ts-open-install-guide";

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

type Modo =
  | "oculto"
  | "entrar"
  | "instalar"
  | "activar"
  | "bloqueado";

async function hasPushSubscription(): Promise<boolean> {
  try {
    await registerPushServiceWorker();
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.getSubscription();
    return !!sub;
  } catch {
    return false;
  }
}

export function PushEnableBanner({ userId }: { userId: string | null }) {
  const [modo, setModo] = useState<Modo>("oculto");
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [listoTrasInstalar, setListoTrasInstalar] = useState(false);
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
      setModo("oculto");
      setClosing(false);
    }, 280);
  }, []);

  const refresh = useCallback(async () => {
    if (!isMobileBrowser()) {
      setModo("oculto");
      return;
    }
    if (isDismissed()) {
      setModo("oculto");
      return;
    }

    // iPhone: sin icono no hay push. Antes que Entrar o Activar.
    if (isIOSDevice() && !isStandaloneDisplay()) {
      setModo("instalar");
      return;
    }

    if (!userId) {
      setModo("entrar");
      return;
    }

    if (!isPushApiSupported()) {
      setModo("oculto");
      return;
    }

    if (typeof Notification !== "undefined" && Notification.permission === "denied") {
      setModo("bloqueado");
      return;
    }

    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      const sub = await hasPushSubscription();
      setModo(sub ? "oculto" : "activar");
      return;
    }

    setModo("activar");
  }, [userId]);

  useEffect(() => {
    // Esperar a que salga (o no) la guía de instalar el icono.
    const t = window.setTimeout(() => setListoTrasInstalar(true), 1000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    function onGuideOpen() {
      setInstallGuideOpen(true);
      setListoTrasInstalar(false);
    }
    function onGuideClosed() {
      setInstallGuideOpen(false);
      setListoTrasInstalar(true);
      void refresh();
    }
    window.addEventListener(TS_INSTALL_GUIDE_OPEN, onGuideOpen);
    window.addEventListener(TS_INSTALL_GUIDE_CLOSED, onGuideClosed);
    return () => {
      window.removeEventListener(TS_INSTALL_GUIDE_OPEN, onGuideOpen);
      window.removeEventListener(TS_INSTALL_GUIDE_CLOSED, onGuideClosed);
    };
  }, [refresh]);

  useEffect(() => {
    void refresh();
    const t1 = window.setTimeout(() => void refresh(), 600);
    const t2 = window.setTimeout(() => void refresh(), 2000);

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

  function onInstalar() {
    window.dispatchEvent(new Event(TS_OPEN_INSTALL_GUIDE));
  }

  if (!listoTrasInstalar || installGuideOpen || modo === "oculto") return null;

  const texto =
    error ??
    (modo === "entrar"
      ? "Entra en tu cuenta para activar los avisos del móvil."
      : modo === "instalar"
        ? "En iPhone no se pueden activar los avisos sin el icono. Pulsa Cómo y añádelo a la pantalla de inicio."
        : modo === "bloqueado"
          ? "Los avisos están bloqueados en el móvil. Actívalos en Ajustes."
          : "Entérate de reservas y mensajes aunque no tengas la App abierta.");

  return (
    <aside
      aria-label={`Activar avisos de ${APP_NAME}`}
      className={["ts-pwa-banner ts-push-banner", closing ? "ts-pwa-banner--out" : ""].join(
        " ",
      )}
    >
      <div className="ts-pwa-txt">
        <strong>Avisos en el móvil</strong>
        <span>{texto}</span>
      </div>
      {modo === "entrar" && (
        <Link href="/login?redirect=/" className="ts-pwa-btn">
          Entrar
        </Link>
      )}
      {modo === "instalar" && (
        <button type="button" className="ts-pwa-btn" onClick={onInstalar}>
          Cómo
        </button>
      )}
      {modo === "activar" && (
        <button
          type="button"
          className="ts-pwa-btn"
          disabled={busy}
          onClick={() => void onEnable()}
        >
          {busy ? "Activando…" : "Activar"}
        </button>
      )}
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
