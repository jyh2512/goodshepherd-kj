self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 외부 도메인 요청은 가로채지 않고 브라우저가 직접 처리하도록 통과
self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (event.request.method !== 'GET' || !url.startsWith(self.location.origin)) {
    return;
  }
  event.respondWith(fetch(event.request));
});
