(() => {
  const localDevelopmentHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

  if (localDevelopmentHosts.has(location.hostname)) {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations()
        .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
        .catch((error) => console.warn("Local Service Worker cleanup failed.", error));
    }

    globalThis.caches?.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("link-portal:"))
          .map((key) => globalThis.caches.delete(key))
      ))
      .catch((error) => console.warn("Local PWA cache cleanup failed.", error));
    return;
  }

  if (!window.isSecureContext || location.protocol === "file:" || !("serviceWorker" in navigator)) return;

  const serviceWorker = navigator.serviceWorker;
  const workerUrl = new URL("service-worker.js", document.baseURI).href;
  const status = document.getElementById("pwaOfflineStatus");
  const badge = status.querySelector(".pwa-offline-badge");
  const label = status.querySelector(".pwa-offline-label");

  function showOfflineReady() {
    if (!badge.hidden || serviceWorker.controller?.scriptURL !== workerUrl) return;
    badge.hidden = false;
    label.textContent = badge.title;
  }

  serviceWorker.addEventListener("controllerchange", showOfflineReady);
  showOfflineReady();
  serviceWorker.register(workerUrl, { updateViaCache: "none" }).catch((error) => {
    console.warn("Offline setup failed.", error);
  });
})();
