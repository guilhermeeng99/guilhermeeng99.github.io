// Kill-switch for the old Flutter service worker. WHY: the previous Flutter build registered a
// service worker at this exact URL that cached the whole app. Browsers that still hold it would
// keep serving the stale Flutter site; on their next update check they fetch this file, which
// replaces the old worker, wipes its caches, unregisters itself and reloads open tabs onto the
// new static site. Nothing on the new site registers a service worker.
// Remove after the end of 2027, when returning visitors have long since been released.

self.addEventListener('install', () => {
  self.skipWaiting();
});

async function deleteAllCaches() {
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

async function reloadOpenClients() {
  const clients = await self.clients.matchAll({ type: 'window' });
  for (const client of clients) {
    if (client.url && 'navigate' in client) client.navigate(client.url);
  }
}

async function release() {
  // Each step is isolated so a failure in one still lets the others run.
  try {
    await deleteAllCaches();
  } catch (error) {
    console.warn('Failed to delete service worker caches:', error);
  }
  try {
    await self.registration.unregister();
  } catch (error) {
    console.warn('Failed to unregister the service worker:', error);
  }
  try {
    await reloadOpenClients();
  } catch (error) {
    console.warn('Failed to reload service worker clients:', error);
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(release());
});
