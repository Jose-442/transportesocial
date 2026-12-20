/** Cuánto hay que mover el scroll para ver el bloque entero, por encima del menú de abajo. */
export function deltaParaVerEntero(args: {
  top: number;
  bottom: number;
  margenArriba: number;
  limiteAbajo: number;
}): number {
  const { top, bottom, margenArriba, limiteAbajo } = args;
  const alto = bottom - top;
  const hueco = limiteAbajo - margenArriba;
  if (alto <= hueco) {
    if (top >= margenArriba && bottom <= limiteAbajo) return 0;
    let delta = 0;
    if (bottom > limiteAbajo) delta = bottom - limiteAbajo;
    if (top - delta < margenArriba) delta = top - margenArriba;
    return Math.abs(delta) < 8 ? 0 : delta;
  }
  const delta = top - margenArriba;
  return Math.abs(delta) < 8 ? 0 : delta;
}

function alturaMenuAbajo(): number {
  const menu = document.querySelector("nav.fixed.bottom-0");
  if (!(menu instanceof HTMLElement)) return 140;
  return Math.ceil(menu.getBoundingClientRect().height);
}

let pendiente = 0;
let objetivo: HTMLElement | null = null;
let generacion = 0;

export function scrollAlCampo(el: HTMLElement) {
  objetivo = el;
  window.clearTimeout(pendiente);
  pendiente = window.setTimeout(() => {
    const nodo = objetivo;
    objetivo = null;
    if (!nodo?.isConnected) return;
    const caja = nodo.getBoundingClientRect();
    if (caja.height === 0) return;
    const delta = deltaParaVerEntero({
      top: caja.top,
      bottom: caja.bottom,
      margenArriba: 72,
      limiteAbajo: window.innerHeight - alturaMenuAbajo() - 20,
    });
    if (delta === 0) return;
    const destino = window.scrollY + delta;
    const actual = ++generacion;
    window.scrollTo({ top: destino, behavior: "smooth" });
    window.setTimeout(() => {
      if (actual !== generacion || !nodo.isConnected) return;
      const luego = nodo.getBoundingClientRect();
      const otra = deltaParaVerEntero({
        top: luego.top,
        bottom: luego.bottom,
        margenArriba: 72,
        limiteAbajo: window.innerHeight - alturaMenuAbajo() - 20,
      });
      if (otra === 0) return;
      window.scrollTo({ top: window.scrollY + otra, behavior: "auto" });
    }, 400);
  }, 60);
}

function primerControlVisible(campo: HTMLElement): HTMLElement | null {
  const lista = campo.querySelectorAll<HTMLElement>(
    "input, select, textarea, button"
  );
  for (const el of lista) {
    if (el instanceof HTMLInputElement && el.type === "hidden") continue;
    if ("disabled" in el && Boolean((el as HTMLInputElement).disabled)) continue;
    if (el.getClientRects().length === 0) continue;
    return el;
  }
  return null;
}

/** Tras el scroll, abre la lista en su sitio (sin scrollIntoView: en móvil movía la casilla). */
function abrirDesplegableTrasScroll(control: HTMLElement) {
  window.setTimeout(() => {
    if (!control.isConnected) return;
    control.focus({ preventScroll: true });
    if (control instanceof HTMLSelectElement) {
      if (typeof control.showPicker === "function") {
        try {
          control.showPicker();
        } catch {
          // Sin gesto de usuario el navegador puede rechazarlo.
        }
      }
      return;
    }
    if (
      control.getAttribute("aria-haspopup") === "listbox" &&
      control.getAttribute("aria-expanded") !== "true"
    ) {
      control.click();
    }
  }, 480);
}

function enfocarControl(campo: HTMLElement) {
  const control = primerControlVisible(campo);
  if (!control) return;
  if (
    control instanceof HTMLSelectElement ||
    control.getAttribute("role") === "combobox"
  ) {
    abrirDesplegableTrasScroll(control);
    return;
  }
  // En Firefox el foco a veces no pega si se pide en el mismo instante.
  window.setTimeout(() => {
    if (!control.isConnected) return;
    control.focus({ preventScroll: true });
    if (
      control.getAttribute("aria-haspopup") === "listbox" &&
      control.getAttribute("aria-expanded") !== "true"
    ) {
      control.click();
    }
  }, 0);
}

export function scrollAlSiguienteVacio(
  raiz: ParentNode | null,
  despuesDe?: HTMLElement | null,
  enfocar = false
) {
  if (!raiz) return;
  let vacios = [...raiz.querySelectorAll<HTMLElement>("[data-campo-vacio]")];
  if (despuesDe) {
    const desde = despuesDe.closest("[data-campo]") ?? despuesDe;
    const campos = [...raiz.querySelectorAll<HTMLElement>("[data-campo]")];
    const indice = desde instanceof HTMLElement ? campos.indexOf(desde) : -1;
    if (indice >= 0) {
      const posteriores = new Set(campos.slice(indice + 1));
      vacios = vacios.filter((vacio) => posteriores.has(vacio));
    }
  }
  for (const vacio of vacios) {
    if (vacio.getClientRects().length === 0) continue;
    scrollAlCampo(vacio);
    if (enfocar) enfocarControl(vacio);
    return;
  }
  const form =
    raiz instanceof HTMLFormElement
      ? raiz
      : raiz instanceof Element
        ? raiz.closest("form")
        : null;
  const ambito: ParentNode | null =
    form ??
    (despuesDe instanceof HTMLElement ? despuesDe.closest("form") : null) ??
    (raiz instanceof Element ? raiz : null);
  if (!ambito) return;
  const marcado = ambito.querySelector<HTMLElement>("[data-scroll-fin]");
  const botones = [
    ...ambito.querySelectorAll<HTMLButtonElement>("button"),
  ].filter((boton) => (boton.getAttribute("type") ?? "submit") === "submit");
  const fin = marcado ?? botones[botones.length - 1];
  if (fin && fin.getClientRects().length > 0) scrollAlCampo(fin);
}

/** Salta solo con dos euros enteros (40). Una cifra, tres, o céntimos, no. */
export function precioListoParaSaltar(valor: string): boolean {
  return /^\d{2}$/.test(valor.trim());
}

/** Salta al escribir las 9 cifras del teléfono. Con +34 o 0034 delante, también. */
export function telefonoListoParaSaltar(valor: string): boolean {
  let n = valor.replace(/[^\d+]/g, "");
  if (n.startsWith("0034")) n = n.slice(4);
  else if (n.startsWith("+34")) n = n.slice(3);
  const digitos = n.replace(/\D/g, "");
  return digitos.length === 9;
}

/** Pasa el cursor al campo siguiente, aunque no esté marcado como vacío. */
export function saltarAlSiguienteCampo(campo: HTMLElement) {
  const raiz = campo.closest("form") ?? campo.parentElement;
  if (!raiz) return;
  const campos = [...raiz.querySelectorAll<HTMLElement>("[data-campo]")];
  const indice = campos.indexOf(campo);
  if (indice < 0) return;
  for (const siguiente of campos.slice(indice + 1)) {
    if (siguiente.getClientRects().length === 0) continue;
    scrollAlCampo(siguiente);
    enfocarControl(siguiente);
    return;
  }
}
