"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { hayVolverMisViajes } from "@/lib/cuenta-mis-viajes-volver";

export function HeaderAuthActions() {
  const pathname = usePathname();
  const campanaEnPerfil = pathname === "/cuenta";
  const aMisViajes = hayVolverMisViajes();
  const hrefCuenta = aMisViajes ? "/cuenta#mis-viajes" : "/cuenta";

  return (
    <div className="flex shrink-0 flex-row items-center gap-1 sm:gap-2">
      {!campanaEnPerfil && <NotificationBell />}
      <Link
        href={hrefCuenta}
        onClick={(e) => {
          if (!aMisViajes) return;
          e.preventDefault();
          window.location.assign("/cuenta#mis-viajes");
        }}
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl px-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
      >
        Mi cuenta
      </Link>
    </div>
  );
}
