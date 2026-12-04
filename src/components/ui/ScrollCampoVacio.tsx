"use client";

import { useEffect } from "react";
import {
  precioListoParaSaltar,
  saltarAlSiguienteCampo,
  scrollAlCampo,
  scrollAlSiguienteVacio,
  telefonoListoParaSaltar,
} from "@/lib/scroll-campo";

function escribiendo(campo: HTMLElement): boolean {
  const activo = document.activeElement;
  if (!(activo instanceof HTMLElement) || !campo.contains(activo)) return false;
  if (activo instanceof HTMLTextAreaElement) return true;
  if (!(activo instanceof HTMLInputElement)) return false;
  if (activo.getAttribute("role") === "combobox") return false;
  const tipo = activo.type;
  return (
    tipo === "text" ||
    tipo === "number" ||
    tipo === "tel" ||
    tipo === "email" ||
    tipo === "password" ||
    tipo === "search" ||
    tipo === ""
  );
}

function emailCompleto(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}

/** Formularios en los que el cursor solo salta al elegir un desplegable. */
function noSaltarDesdeTexto(campo: HTMLElement): boolean {
  if (!campo.closest("[data-salto-solo-desplegable]")) return false;
  return !(campo.querySelector("select") instanceof HTMLSelectElement);
}

/** Email ya completo: hay que saltar aunque el cursor siga ahí. */
function emailListoParaSaltar(campo: HTMLElement): boolean {
  const input = campo.querySelector("input");
  return (
    input instanceof HTMLInputElement &&
    input.type === "email" &&
    emailCompleto(input.value)
  );
}

export function ScrollCampoVacio() {
  useEffect(() => {
    function alRellenar(campo: HTMLElement, ponerCursor = false) {
      if (escribiendo(campo) && !emailListoParaSaltar(campo)) return;
      if (ponerCursor && noSaltarDesdeTexto(campo)) return;
      // Tras volver del banco: no saltar al pulsar Mascotas (subía a Salida).
      try {
        if (sessionStorage.getItem("transporte-social-quedar-banco") === "1") {
          return;
        }
      } catch {
        // sessionStorage no disponible
      }
      const form = campo.closest("form");
      scrollAlSiguienteVacio(form ?? document, ponerCursor ? campo : null, ponerCursor);
    }

    function alError(el: HTMLElement) {
      const form = el.closest("form");
      const aviso = form?.querySelector("[data-aviso-publicar]");
      // El aviso de publicar va delante. Si se salta al campo, ese aviso
      // se queda arriba y desaparece de la pantalla.
      scrollAlCampo(aviso instanceof HTMLElement ? aviso : el);
    }

    let esperaRelleno = 0;

    function alMutacion(cambios: MutationRecord[]) {
      const rellenos: HTMLElement[] = [];
      let camposNuevos = false;
      for (const cambio of cambios) {
        if (
          cambio.type === "attributes" &&
          cambio.attributeName === "data-campo-vacio" &&
          cambio.target instanceof HTMLElement &&
          cambio.oldValue !== null &&
          !cambio.target.hasAttribute("data-campo-vacio")
        ) {
          rellenos.push(cambio.target);
        }
        if (
          cambio.type === "attributes" &&
          cambio.attributeName === "data-campo-error" &&
          cambio.target instanceof HTMLElement &&
          cambio.target.hasAttribute("data-campo-error")
        ) {
          alError(cambio.target);
        }
        if (cambio.type === "childList") {
          for (const nodo of cambio.addedNodes) {
            if (!(nodo instanceof HTMLElement)) continue;
            if (
              (nodo.hasAttribute("data-campo") &&
                nodo.hasAttribute("data-campo-vacio")) ||
              nodo.querySelector("[data-campo][data-campo-vacio]")
            ) {
              camposNuevos = true;
            }
            const marcado = nodo.hasAttribute("data-campo-error")
              ? nodo
              : nodo.querySelector("[data-campo-error]");
            if (marcado instanceof HTMLElement) alError(marcado);
          }
        }
      }
      const ultimo = rellenos[rellenos.length - 1];
      if (!ultimo && !camposNuevos) return;
      // Tras elegir un botón (p. ej. «Solo para bulto») React monta el precio
      // después; el foco en el mismo instante del observador a veces no pega.
      window.clearTimeout(esperaRelleno);
      esperaRelleno = window.setTimeout(() => {
        if (ultimo?.isConnected) {
          alRellenar(ultimo, true);
          return;
        }
        const activo = document.activeElement;
        const campoActivo =
          activo instanceof HTMLElement
            ? activo.closest("[data-campo]")
            : null;
        if (
          campoActivo instanceof HTMLElement &&
          campoActivo.isConnected &&
          !campoActivo.hasAttribute("data-campo-vacio")
        ) {
          alRellenar(campoActivo, true);
        }
      }, 50);
    }

    function alInvalid(event: Event) {
      const el = event.target;
      if (el instanceof HTMLElement) scrollAlCampo(el);
    }

    let esperaTecleo = 0;

    function alTecleo(event: Event) {
      const el = event.target;
      // En un texto largo (descripción del bulto, etc.) no hay que bajar
      // a cada palabra: el usuario sigue escribiendo. Solo al salir del campo.
      if (el instanceof HTMLTextAreaElement) return;
      const esCaja =
        el instanceof HTMLInputElement &&
        (el.type === "text" ||
          el.type === "search" ||
          el.type === "tel" ||
          el.type === "email" ||
          el.type === "password" ||
          el.type === "number" ||
          el.type === "");
      if (!esCaja || el.getAttribute("role") === "combobox") return;
      const campo = el.closest("[data-campo]");
      if (!(campo instanceof HTMLElement)) return;
      if (noSaltarDesdeTexto(campo)) return;
      window.clearTimeout(esperaTecleo);
      esperaTecleo = window.setTimeout(() => {
        const valor = el.value.trim();
        if (el.type === "tel") {
          if (!telefonoListoParaSaltar(valor)) return;
          saltarAlSiguienteCampo(campo);
          return;
        }
        // Precio: type=number o inputMode numérico (viajes en la ciudad).
        const esPrecio =
          el.type === "number" ||
          el.inputMode === "numeric" ||
          el.inputMode === "decimal";
        if (esPrecio) {
          // Dos euros enteros (40) saltan. Una cifra se queda.
          // Tres cifras (100) no saltan, para poder añadir el tercer número.
          // Con coma o punto no salta: no hay céntimos.
          if (!precioListoParaSaltar(valor)) return;
        } else if (valor === "") {
          return;
        } else if (el.type === "email") {
          // Solo cuando el email parece completo (no a mitad: tir@hotma…).
          if (!emailCompleto(valor)) return;
        } else if (el.type === "password") {
          // Contraseña: al menos unos caracteres, no al primer toque.
          if (valor.length < 6) return;
        }
        if (
          campo.hasAttribute("data-campo-vacio") &&
          el.type !== "email"
        ) {
          return;
        }
        const form = campo.closest("form");
        scrollAlSiguienteVacio(form ?? document, campo, true);
      }, 400);
    }

    function alSalir(event: FocusEvent) {
      const el = event.target;
      if (!(el instanceof HTMLElement)) return;
      if (el instanceof HTMLInputElement && el.type === "tel") return;
      const campo = el.closest("[data-campo]");
      if (!(campo instanceof HTMLElement)) return;
      window.setTimeout(() => {
        if (campo.hasAttribute("data-campo-vacio")) return;
        if (noSaltarDesdeTexto(campo)) return;
        alRellenar(campo);
      }, 160);
    }

    document.addEventListener("invalid", alInvalid, true);
    document.addEventListener("input", alTecleo, true);
    document.addEventListener("focusout", alSalir, true);
    const observador = new MutationObserver(alMutacion);
    observador.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["data-campo-vacio", "data-campo-error"],
    });

    return () => {
      document.removeEventListener("invalid", alInvalid, true);
      document.removeEventListener("input", alTecleo, true);
      document.removeEventListener("focusout", alSalir, true);
      window.clearTimeout(esperaTecleo);
      window.clearTimeout(esperaRelleno);
      observador.disconnect();
    };
  }, []);

  return null;
}
