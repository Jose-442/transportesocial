self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = { title: "Transporte Social", body: "", url: "/" };
  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch {
    try {
      const text = event.data ? event.data.text() : "";
      if (text) data.body = text;
    } catch {
      /* payload vacío */
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "Transporte Social", {
      body: data.body || "",
      icon: "/brand/icon-192.png",
      badge: "/brand/icon-192.png",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // Preferir la ventana/app ya abierta (misma sesión), no Safari vacío.
        const mismoOrigen = clientList.filter((client) => {
          try {
            return new URL(client.url).origin === self.location.origin;
          } catch {
            return false;
          }
        });

        const preferida =
          mismoOrigen.find((c) => c.focused) ||
          mismoOrigen.find((c) => "focus" in c) ||
          null;

        if (preferida) {
          const foco = preferida.focus ? preferida.focus() : Promise.resolve();
          return foco.then(() => {
            if ("navigate" in preferida && typeof preferida.navigate === "function") {
              return preferida.navigate(target);
            }
            preferida.postMessage({ type: "TS_NAVIGATE", url: target });
            return preferida;
          });
        }

        if (self.clients.openWindow) {
          return self.clients.openWindow(target);
        }
        return undefined;
      })
  );
});
