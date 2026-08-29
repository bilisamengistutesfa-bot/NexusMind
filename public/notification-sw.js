self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open('nexusmind-notifications-v1').then((cache) => cache.addAll(['/favicon-optimized.svg']))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.preventDefault();

  const url = event.notification.data && event.notification.data.url ? event.notification.data.url : '/';
  const replyAction = event.action === 'open';

  event.waitUntil(
    (async () => {
      const allClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      const matchingClient = allClients.find((client) => client.url.includes(location.origin));

      if (matchingClient) {
        matchingClient.focus();
        if (replyAction) {
          matchingClient.postMessage({ type: 'nexusmind-open', url });
        }
      } else {
        clients.openWindow(url);
      }

      event.notification.close();
    })()
  );
});

self.addEventListener('push', (event) => {
  const payload = event.data && event.data.json ? event.data.json() : null;
  const title = payload && payload.title ? payload.title : 'NexusMind';
  const body = payload && payload.body ? payload.body : 'You have a new update';
  const url = payload && payload.url ? payload.url : '/';
  const icon = payload && payload.icon ? payload.icon : '/favicon-optimized.svg';

  const options = {
    body,
    icon,
    badge: '/favicon-optimized.svg',
    data: { url },
    tag: `nexusmind-${Date.now()}`,
    renotify: true,
    requireInteraction: true,
    actions: [{ action: 'open', title: 'Open' }],
    vibrate: [80, 40, 80],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
