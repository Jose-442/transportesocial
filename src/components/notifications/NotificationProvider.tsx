"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { esAvisoChatAdmin } from "@/lib/reservas/segunda-cancelacion";
import type { Notificacion } from "@/types/database";
import { NotificationToast } from "./NotificationToast";

type Ctx = {
  unreadCount: number;
  notifications: Notificacion[];
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  markAsReadByEnlace: (enlace: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const NotificationContext = createContext<Ctx | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications debe usarse dentro de NotificationProvider");
  }
  return ctx;
}

function playNotificationSound() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Sin audio en algunos navegadores hasta interacción del usuario
  }
}

export function NotificationProvider({
  userId,
  children,
}: {
  userId: string | null;
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState<Notificacion[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [toast, setToast] = useState<Notificacion | null>(null);
  const notificacionesRef = useRef<Notificacion[]>([]);
  useEffect(() => {
    notificacionesRef.current = notifications;
  }, [notifications]);

  const refresh = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setUnreadTotal(0);
      return;
    }
    const supabase = createClient();
    const [{ data }, { count }] = await Promise.all([
      supabase
        .from("notificaciones")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("notificaciones")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("leida", false),
    ]);
    setNotifications((data as Notificacion[]) ?? []);
    setUnreadTotal(count ?? 0);
  }, [userId]);

  const markAsRead = useCallback(
    async (id: string) => {
      if (!userId) return;
      const supabase = createClient();
      await supabase
        .from("notificaciones")
        .update({ leida: true })
        .eq("id", id)
        .eq("user_id", userId);
      setNotifications((prev) => {
        const era = prev.find((n) => n.id === id);
        if (era && !era.leida) {
          setUnreadTotal((n) => Math.max(0, n - 1));
        }
        return prev.map((n) => (n.id === id ? { ...n, leida: true } : n));
      });
    },
    [userId]
  );

  const markAllAsRead = useCallback(async () => {
    if (!userId) return;
    const supabase = createClient();
    await supabase
      .from("notificaciones")
      .update({ leida: true })
      .eq("user_id", userId)
      .eq("leida", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, leida: true })));
    setUnreadTotal(0);
  }, [userId]);

  const markAsReadByEnlace = useCallback(
    async (enlace: string) => {
      if (!userId) return;
      const supabase = createClient();
      await supabase
        .from("notificaciones")
        .update({ leida: true })
        .eq("user_id", userId)
        .eq("enlace", enlace)
        .eq("leida", false);
      setNotifications((prev) => {
        const marcadas = prev.filter((n) => n.enlace === enlace && !n.leida).length;
        if (marcadas > 0) {
          setUnreadTotal((n) => Math.max(0, n - marcadas));
        }
        return prev.map((n) =>
          n.enlace === enlace ? { ...n, leida: true } : n
        );
      });
    },
    [userId]
  );

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setUnreadTotal(0);
      return;
    }
    let cancelado = false;
    (async () => {
      try {
        await fetch("/api/avisos/sync", { method: "POST" });
      } catch {
        // Si falla el relleno, igual se leen los avisos que ya haya.
      }
      try {
        const { reasignarPushACuentaActual } = await import(
          "@/lib/push/browser"
        );
        await reasignarPushACuentaActual();
      } catch {
        // Sin push en este dispositivo
      }
      if (!cancelado) await refresh();
    })();
    return () => {
      cancelado = true;
    };
  }, [userId, refresh]);

  // Al pulsar un aviso push: el service worker puede pedir ir a una URL.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    function onMessage(event: MessageEvent) {
      const data = event.data as { type?: string; url?: string } | null;
      if (!data || data.type !== "TS_NAVIGATE" || !data.url) return;
      try {
        const destino = new URL(data.url, window.location.origin);
        if (destino.origin === window.location.origin) {
          window.location.href = destino.pathname + destino.search + destino.hash;
        }
      } catch {
        // URL rara: ignorar
      }
    }
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => {
      navigator.serviceWorker.removeEventListener("message", onMessage);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`notificaciones-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notificaciones",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const notif = payload.new as Notificacion;
          setNotifications((prev) => [notif, ...prev]);
          if (!notif.leida) setUnreadTotal((n) => n + 1);
          playNotificationSound();
          if (esAvisoChatAdmin(notif) && notif.enlace) {
            if (window.location.pathname !== notif.enlace) {
              window.location.assign(notif.enlace);
            }
            return;
          }
          setToast(notif);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notificaciones",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          // Desde el 2.º mensaje del mismo chat no se crea aviso nuevo: se
          // refresca el que había (no leído y con hora nueva).
          const notif = payload.new as Notificacion;
          const antes = notificacionesRef.current.find((n) => n.id === notif.id);
          const esNuevoMensaje =
            !notif.leida && (!antes || antes.created_at !== notif.created_at);
          setNotifications((prev) =>
            esNuevoMensaje
              ? [notif, ...prev.filter((n) => n.id !== notif.id)]
              : prev.map((n) => (n.id === notif.id ? notif : n))
          );
          if (esNuevoMensaje) {
            if (!antes || antes.leida) setUnreadTotal((n) => n + 1);
            playNotificationSound();
            setToast(notif);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const unreadCount = unreadTotal;

  return (
    <NotificationContext.Provider
      value={{ unreadCount, notifications, markAsRead, markAllAsRead, markAsReadByEnlace, refresh }}
    >
      {children}
      {toast && (
        <NotificationToast
          notification={toast}
          onClose={() => setToast(null)}
          onOpen={() => {
            markAsRead(toast.id);
            setToast(null);
          }}
        />
      )}
    </NotificationContext.Provider>
  );
}
