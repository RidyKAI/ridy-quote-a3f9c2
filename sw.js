/* RIDY 견적 도우미 - 서비스워커
   · 앱을 오프라인에서도 열 수 있게 파일을 캐시합니다.
   · 단가(prices.js)를 고친 뒤에는 아래 CACHE 버전 숫자를 +1 해주세요.
     (그래야 폰이 새 단가를 다시 받아갑니다. 예: v1 → v2)                */
const CACHE = 'ridy-quote-v6';
const ASSETS = [
  './',
  './index.html',
  './prices.js',
  './manifest.webmanifest',
  './logo-mark.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 네트워크 우선 → 실패하면 캐시 (온라인이면 항상 최신, 오프라인이면 저장본) */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  if (!sameOrigin) return; // OCR CDN 등 외부 파일은 캐싱하지 않음 (브라우저에 맡김)
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
