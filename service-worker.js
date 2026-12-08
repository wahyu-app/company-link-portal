const APP_SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `link-portal:${APP_SCOPE.pathname}:`;
// Bump this version whenever a precached file changes.
const CACHE_NAME = `${CACHE_PREFIX}8`;
const PRECACHE_URLS = [
  "index.html",
  "project-survey.html",
  "styles.css",
  "main.js",
  "pwa.js",
  "manifest.webmanifest",
  "project-survey.config.js",
  "project-survey-import.js",
  "project-survey-catalog.js",
  "project-survey.js",
  "assets/images/favicon.png",
  "assets/images/perkom-logo.png",
  "assets/images/perkom-loading.png",
  "assets/images/perkom-loading-light.png",
  "assets/images/project-survey-logo.png",
  "assets/images/link-portal-192.png",
  "assets/images/link-portal-512.png",
  "assets/images/link-portal-maskable-512.png",
  "assets/images/link-portal-apple-180.png",
  "assets/vendor/bootstrap-icons/bootstrap-icons.min.css",
  "assets/vendor/bootstrap-icons/fonts/bootstrap-icons.woff",
  "assets/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2",
  "assets/vendor/roboto/roboto.css",
  "assets/vendor/roboto/roboto-cyrillic-ext.woff2",
  "assets/vendor/roboto/roboto-cyrillic.woff2",
  "assets/vendor/roboto/roboto-greek-ext.woff2",
  "assets/vendor/roboto/roboto-greek.woff2",
  "assets/vendor/roboto/roboto-math.woff2",
  "assets/vendor/roboto/roboto-symbols.woff2",
  "assets/vendor/roboto/roboto-vietnamese.woff2",
  "assets/vendor/roboto/roboto-latin-ext.woff2",
  "assets/vendor/roboto/roboto-latin.woff2",
  "assets/vendor/jspdf/jspdf-2.5.1.umd.min.js",
  "assets/vendor/sheetjs/xlsx-0.20.3.mini.min.js",
  "assets/vendor/heic-to/heic-to-1.5.2.js",
].map((path) => new URL(path, APP_SCOPE));

const assetsByPath = new Map(PRECACHE_URLS.map((url) => [url.pathname, url.href]));
assetsByPath.set(APP_SCOPE.pathname, new URL("index.html", APP_SCOPE).href);

self.addEventListener("install", (event) => {
  const requests = PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(requests)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const oldCaches = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    await Promise.all(oldCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== APP_SCOPE.origin) return;

  const asset = assetsByPath.get(url.pathname);
  if (!asset) return;

  event.respondWith(caches.match(asset, { cacheName: CACHE_NAME }).then((response) => response || fetch(request)));
});
