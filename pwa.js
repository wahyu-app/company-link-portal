(() => {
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
