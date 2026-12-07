"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

type GuideStep = {
  key: string;
  content: ReactNode;
};

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="1.15em"
      height="1.15em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 4v8" />
      <path d="M8.5 8.5 12 4.5 15.5 8.5" />
      <path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

const IOS_STEPS_OPEN_SAFARI: GuideStep[] = [
  {
    key: "safari",
    content: "Abre Safari (la brújula azul).",
  },
  {
    key: "url",
    content: "Entra en transportesocial.es",
  },
];

const IOS_STEPS_INSTALL: GuideStep[] = [
  {
    key: "share",
    content: (
      <>
        Pulsa Compartir <ShareIcon className="ts-pwa-step-share" />
      </>
    ),
  },
  {
    key: "add",
    content: "Busca «Añadir a pantalla de inicio» y pulsa Añadir.",
  },
  {
    key: "edit",
    content:
      "Si no sale esa opción: baja al final → «Editar acciones» → en Otras acciones pulsa el + de «Añadir a pantalla de inicio» → OK → vuelve a Compartir.",
  },
];

/** Safari real en iPhone (no Chrome/Edge/Firefox). */
function isSafariOnIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const ios =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios) return false;
  if (/CriOS|EdgiOS|FxiOS|OPiOS|OPT\//i.test(ua)) return false;
  return true;
}

const ANDROID_STEPS: GuideStep[] = [
  {
    key: "chrome",
    content: "Abre la web en Chrome (o el navegador del móvil).",
  },
  {
    key: "menu",
    content: "Pulsa el menú ⋮ (tres puntitos).",
  },
  {
    key: "install",
    content: "Elige «Instalar aplicación» o «Añadir a pantalla de inicio».",
  },
  {
    key: "done",
    content: "Confirma y listo: te queda el icono en el móvil.",
  },
];

const DISMISS_DRAG_PX = 70;

export const TS_INSTALL_GUIDE_OPEN = "ts-install-guide-open";
export const TS_INSTALL_GUIDE_CLOSED = "ts-install-guide-closed";

function useCardTop(open: boolean): number | null {
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      setTop(null);
      return;
    }

    function measure() {
      const logo =
        document.querySelector<HTMLElement>(".portada-logo") ||
        document.querySelector<HTMLElement>('img[alt="Transporte Social"]');
      if (!logo) {
        setTop(Math.round(window.innerHeight * 0.42));
        return;
      }
      const bottom = logo.getBoundingClientRect().bottom;
      setTop(Math.max(0, Math.round(bottom)));
    }

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [open]);

  return top;
}

function useSwipeDownClose(
  open: boolean,
  onClose: () => void,
  boxRef: RefObject<HTMLDivElement | null>,
) {
  const [offsetY, setOffsetY] = useState(0);
  const [closing, setClosing] = useState(false);
  const startY = useRef(0);
  const lastY = useRef(0);
  const dragging = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) {
      setOffsetY(0);
      setClosing(false);
      dragging.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = boxRef.current;
    if (!el) return;

    function onStart(e: TouchEvent) {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button")) return;
      dragging.current = true;
      startY.current = e.touches[0].clientY;
      lastY.current = 0;
      setClosing(false);
    }

    function onMove(e: TouchEvent) {
      if (!dragging.current || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) {
        lastY.current = 0;
        setOffsetY(0);
        return;
      }
      e.preventDefault();
      lastY.current = dy;
      setOffsetY(dy);
    }

    function onEnd() {
      if (!dragging.current) return;
      dragging.current = false;
      const dy = lastY.current;
      if (dy >= DISMISS_DRAG_PX) {
        setClosing(true);
        setOffsetY(Math.max(dy, window.innerHeight));
        window.setTimeout(() => onCloseRef.current(), 160);
        return;
      }
      setOffsetY(0);
    }

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);

    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [open, boxRef]);

  return { offsetY, closing };
}

type GuideShellProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  steps: GuideStep[];
  label: string;
  id: string;
};

function GuideShell({
  open,
  onClose,
  title,
  subtitle,
  steps,
  label,
  id,
}: GuideShellProps) {
  const cardTop = useCardTop(open);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const { offsetY, closing } = useSwipeDownClose(open, onClose, boxRef);

  useEffect(() => {
    if (open) {
      window.dispatchEvent(new Event(TS_INSTALL_GUIDE_OPEN));
      return () => {
        window.dispatchEvent(new Event(TS_INSTALL_GUIDE_CLOSED));
      };
    }
    window.dispatchEvent(new Event(TS_INSTALL_GUIDE_CLOSED));
  }, [open]);

  if (!open) return null;

  const boxStyle: CSSProperties = {
    ...(cardTop == null
      ? {}
      : ({ ["--ts-pwa-card-top"]: `${cardTop}px` } as CSSProperties)),
    transform: `translateY(${offsetY}px)`,
    transition: closing || offsetY === 0 ? "transform 0.16s ease-out" : "none",
  };

  return (
    <div id={id} className="ts-pwa-ios-guide">
      <div
        ref={boxRef}
        className="ts-pwa-ios-box"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={boxStyle}
      >
        <div className="ts-pwa-drag" aria-hidden>
          <span className="ts-pwa-drag-bar" />
        </div>
        <p className="ts-pwa-ios-title">{title}</p>
        {subtitle ? <p className="ts-pwa-ios-sub">{subtitle}</p> : null}
        <ol className="ts-pwa-ios-steps">
          {steps.map((step) => (
            <li key={step.key}>{step.content}</li>
          ))}
        </ol>
        <button type="button" className="ts-pwa-ios-ok" onClick={onClose}>
          AHORA NO
        </button>
      </div>
    </div>
  );
}

type PwaIosInstallGuideProps = {
  open: boolean;
  onClose: () => void;
};

export function PwaIosInstallGuide({ open, onClose }: PwaIosInstallGuideProps) {
  const [inSafari, setInSafari] = useState(false);

  useEffect(() => {
    if (!open) return;
    setInSafari(isSafariOnIos());
  }, [open]);

  const steps = inSafari
    ? IOS_STEPS_INSTALL
    : [...IOS_STEPS_OPEN_SAFARI, ...IOS_STEPS_INSTALL];

  return (
    <GuideShell
      id="ts-pwa-ios-guide"
      open={open}
      onClose={onClose}
      title="PON EL ICONO DE ESTA APP EN TU IPHONE"
      subtitle="SIN EL ICONO NO PODRAS ACTIVAR...LAS NOTIFICACIONES"
      steps={steps}
      label="Instrucciones para instalar en iPhone"
    />
  );
}

type PwaGenericInstallGuideProps = {
  open: boolean;
  onClose: () => void;
};

export function PwaGenericInstallGuide({
  open,
  onClose,
}: PwaGenericInstallGuideProps) {
  return (
    <GuideShell
      id="ts-pwa-generic-guide"
      open={open}
      onClose={onClose}
      title="PON EL ICONO DE ESTA APP EN TU MOVIL"
      steps={ANDROID_STEPS}
      label="Instrucciones para instalar la aplicación"
    />
  );
}
