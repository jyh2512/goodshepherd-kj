const MAPS_CACHE = 'goodshepherd-maps-v1';

// 초기 설치 시 지도 이미지를 프리캐시하지 않음 (지연 캐싱 유지)
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('goodshepherd-maps-') && k !== MAPS_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// 지도(/maps/) 요청만 실제 열람 시 런타임 캐시에 지연 저장, 나머지는 브라우저/네트워크 기본 통과
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isMapAsset = url.origin === self.location.origin && url.pathname.includes('/maps/');

  if (isMapAsset) {
    event.respondWith(
      caches.open(MAPS_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((networkRes) => {
            if (networkRes && networkRes.ok) {
              cache.put(event.request, networkRes.clone());
            }
            return networkRes;
          });
        })
      )
    );
    return;
  }

  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(fetch(event.request, { cache: 'no-cache' }));
    return;
  }
  event.respondWith(fetch(event.request));
});
