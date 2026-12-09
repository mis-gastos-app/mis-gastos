// Guarda la app en el teléfono para que abra sin internet.
// Al cambiar cualquier archivo de la app, subir el número de VERSION.
const VERSION = "mis-gastos-v21";
const ARCHIVOS = ["./", "index.html", "estilos.css", "app.js", "datos.js", "manifest.webmanifest", "icono.svg", "icono-180.png", "icono-192.png", "icono-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Letras de Google: se guardan la primera vez que se descargan.
  if (url.hostname.endsWith("googleapis.com") || url.hostname.endsWith("gstatic.com")) {
    e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { c.put(e.request, r.clone()); return r; })));
    return;
  }
  // Archivos de la app: primero internet (para recibir mejoras), si no hay, lo guardado.
  // «no-cache»: siempre pregunta a internet si hay algo nuevo (antes podía usar una copia de hasta 10 minutos).
  const fresco = e.request.mode === "navigate" ? new Request(e.request.url, { cache: "no-cache" }) : new Request(e.request, { cache: "no-cache" });
  e.respondWith(fetch(fresco).then((r) => { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
