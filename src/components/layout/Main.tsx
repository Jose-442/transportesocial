"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

export function Main({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isChat = /^\/reservas\/[^/]+\/chat\/?$/.test(pathname);

  useEffect(() => {
    const noSubir = () => {
      if (window.location.hash) return true;
      // Tras conectar el banco: no subir al inicio (ni al limpiar la dirección).
      if (
        new URLSearchParams(window.location.search).get("vuelta_banco") === "1"
      ) {
        return true;
      }
      try {
        if (sessionStorage.getItem("transporte-social-quedar-banco") === "1") {
          return true;
        }
      } catch {
        // sessionStorage no disponible
      }
      return false;
    };
    if (noSubir()) return;
    const subir = () => {
      if (noSubir()) return;
      window.scrollTo(0, 0);
    };
    subir();
    const frame = requestAnimationFrame(subir);
    const despues = window.setTimeout(subir, 0);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(despues);
    };
  }, [pathname]);

  return (
    <main
      className={[
        "mx-auto w-full flex-1",
        isHome
          ? "max-w-none bg-emerald-700 px-0 py-0 pb-28 md:pb-24"
          : isChat
            ? "flex min-h-0 flex-col max-w-lg px-4 pt-3 pb-[calc(var(--ts-bottom-nav)+0.5rem)] md:max-w-2xl lg:max-w-4xl"
            : "min-h-[calc(100dvh-7rem)] max-w-lg px-4 py-4 pb-36 md:max-w-2xl md:pb-52 lg:max-w-4xl",
      ].join(" ")}
    >
      {children}
    </main>
  );
}
