"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  iniciarOnboardingStripeConnect,
  sincronizarMiStripeConnect,
} from "@/actions/stripe-connect";
import { Button } from "@/components/ui/Button";
import { scrollAlCampo } from "@/lib/scroll-campo";
import {
  TEXTO_CONECTAR_BANCO_PUBLICAR,
  TEXTO_PRIMER_VIAJE_MAS_LARGO,
} from "@/lib/stripe/conductor-cobro-mensajes";

const ANCLA_BANCO = "conectar-banco";
/** Debajo del banco, en el formulario de publicar ruta. */
const ANCLA_MASCOTAS = "acepta-mascotas";
const CLAVE_QUEDAR_BANCO = "transporte-social-quedar-banco";

function marcarQuedarEnBanco() {
  try {
    sessionStorage.setItem(CLAVE_QUEDAR_BANCO, "1");
  } catch {
    // sessionStorage no disponible
  }
}

function soltarQuedarEnBanco() {
  try {
    sessionStorage.removeItem(CLAVE_QUEDAR_BANCO);
  } catch {
    // sessionStorage no disponible
  }
}

function destinoTrasVueltaBanco(): HTMLElement | null {
  // Primero las casillas que faltan (Mascotas), no el aviso verde del banco.
  const mascotas = document.getElementById(ANCLA_MASCOTAS);
  if (mascotas?.hasAttribute("data-campo-vacio")) return mascotas;
  const vacio = document.querySelector<HTMLElement>("[data-campo-vacio]");
  if (vacio) return vacio;
  if (mascotas) return mascotas;
  return document.getElementById(ANCLA_BANCO);
}

function scrollTrasVueltaBancoConReintentos() {
  if (typeof window === "undefined") return;
  const intentar = () => {
    const el = destinoTrasVueltaBanco();
    if (el) scrollAlCampo(el);
  };
  intentar();
  window.requestAnimationFrame(intentar);
  window.setTimeout(intentar, 120);
  window.setTimeout(intentar, 400);
  window.setTimeout(intentar, 900);
}

/** Quita ?vuelta_banco sin recargar ni hacer navegar a Next (eso subía la página). */
function limpiarParametroVueltaBanco() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("vuelta_banco")) return;
  url.searchParams.delete("vuelta_banco");
  const limpia = url.pathname + (url.search ? url.search : "") + url.hash;
  window.history.replaceState(window.history.state, "", limpia);
}

export function ConectarBancoAlPublicar({
  payoutsEnabled,
  accountId,
  returnPath,
  onListoChange,
}: {
  payoutsEnabled: boolean;
  accountId: string | null;
  returnPath: string;
  onListoChange?: (listo: boolean) => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listo, setListo] = useState(payoutsEnabled);
  const [sincronizando, setSincronizando] = useState(false);
  const syncHecho = useRef(false);
  const scrollVueltaHecho = useRef(false);

  useEffect(() => {
    setListo(payoutsEnabled);
  }, [payoutsEnabled]);

  useEffect(() => {
    onListoChange?.(listo);
  }, [listo, onListoChange]);

  // Al volver de Stripe: bajar al banco / Mascotas y no volver a subir.
  useEffect(() => {
    if (scrollVueltaHecho.current) return;
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams(window.location.search);
    if (qs.get("vuelta_banco") !== "1") return;

    scrollVueltaHecho.current = true;
    marcarQuedarEnBanco();
    scrollTrasVueltaBancoConReintentos();
    // Limpiar la dirección sin router.replace (ese hacía subir otra vez).
    const limpiar = window.setTimeout(() => {
      limpiarParametroVueltaBanco();
    }, 500);
    const soltar = window.setTimeout(() => {
      soltarQuedarEnBanco();
    }, 4000);
    return () => {
      window.clearTimeout(limpiar);
      window.clearTimeout(soltar);
    };
  }, []);

  // Por si la página aún muestra el botón tras volver de Stripe.
  useEffect(() => {
    if (listo || syncHecho.current) return;
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams(window.location.search);
    if (qs.get("connect") !== "return") return;

    syncHecho.current = true;
    setSincronizando(true);
    marcarQuedarEnBanco();
    scrollTrasVueltaBancoConReintentos();
    void (async () => {
      try {
        const { listo: ok } = await sincronizarMiStripeConnect();
        if (ok) {
          setListo(true);
          onListoChange?.(true);
        }
        const limpia = returnPath.split("?")[0] || returnPath;
        router.replace(`${limpia}?vuelta_banco=1`);
        router.refresh();
      } catch {
        // Si falla, el usuario puede pulsar el botón otra vez.
      } finally {
        setSincronizando(false);
      }
    })();
  }, [listo, returnPath, router]);

  async function onConectar() {
    setLoading(true);
    setError(null);
    try {
      const result = await iniciarOnboardingStripeConnect({ returnPath });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.url) {
        // Guardar lo rellenado ahora: al ir a Stripe se sale de la página.
        try {
          window.dispatchEvent(new Event("transporte-social-guardar-borrador"));
        } catch {
          // ignore
        }
        window.location.href = result.url;
        return;
      }
      setError("No se pudo abrir Stripe. Prueba otra vez.");
    } catch {
      setError("Error al abrir Stripe. Recarga la página y prueba otra vez.");
    } finally {
      setLoading(false);
    }
  }

  if (listo) {
    return (
      <div id={ANCLA_BANCO} className="scroll-mt-24">
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Cuenta bancaria conectada. Ya pueden reservarte y cobrarás en tu banco.
        </p>
      </div>
    );
  }

  if (sincronizando) {
    return (
      <div id={ANCLA_BANCO} className="scroll-mt-24">
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-zinc-800">
          Comprobando la cuenta bancaria…
        </p>
      </div>
    );
  }

  return (
    <div
      id={ANCLA_BANCO}
      className="scroll-mt-24 space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3"
    >
      <p className="text-sm text-zinc-800">{TEXTO_CONECTAR_BANCO_PUBLICAR}</p>
      <p className="text-sm text-zinc-700">{TEXTO_PRIMER_VIAJE_MAS_LARGO}</p>
      <Button
        type="button"
        variant="secondary"
        fullWidth
        disabled={loading}
        onClick={onConectar}
      >
        {loading
          ? "Abriendo…"
          : accountId
            ? "Terminar de conectar el banco"
            : "Conectar cuenta bancaria"}
      </Button>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
