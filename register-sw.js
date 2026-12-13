(() => {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;

  window.addEventListener('load', () => {
    const workerUrl = new URL('service-worker.js', document.baseURI);
    const appScope = new URL('./', document.baseURI).pathname;
    navigator.serviceWorker.register(workerUrl.href, { scope: appScope })
      .then((registration) => registration.update())
      .catch((error) => console.warn('Não foi possível ativar o modo instalável:', error));
  });
})();
