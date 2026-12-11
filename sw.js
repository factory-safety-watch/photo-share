// Safety Watch service worker: shows push notifications even when the page is closed.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    const sub = await self.registration.pushManager.getSubscription();
    if (d.skip && sub && sub.endpoint === d.skip) return; // uploader's own browser
    await self.registration.showNotification(d.title || "Safety Watch", {
      body: d.body || "New safety photo",
      icon: "icon-192.png",
      badge: "icon-192.png",
      image: d.image,
      tag: "safety-" + Date.now(),
      data: { url: d.url || "./" },
      vibrate: [200, 100, 200]
    });
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(url) && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
