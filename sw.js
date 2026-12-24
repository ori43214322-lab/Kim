/* 신창파출소 AI 치안 웹앱 · 오프라인 캐시 */
const CACHE = 'sinchang-v41';
const BASE = '/Kim/';
const PAGES = [
  BASE,
  BASE + 'index.html',
  BASE + 'police-civil-helper/',
  BASE + 'police-civil-helper/index.html',
  BASE + 'reels/',
  BASE + 'reels/index.html',
  BASE + 'voice-phishing-checker/',
  BASE + 'voice-phishing-checker/index.html',
  BASE + 'chang23-patrol-dashboard/',
  BASE + 'chang23-patrol-dashboard/index.html',
  BASE + 'crime-prevention-song/',
  BASE + 'crime-prevention-song/index.html',
  BASE + 'chief-activities/',
  BASE + 'chief-activities/index.html',
  BASE + 'chief-activities/photos/01.jpg',
  BASE + 'chief-activities/photos/02.jpg',
  BASE + 'chief-activities/photos/03.jpg',
  BASE + 'chief-activities/photos/04.jpg',
  BASE + 'chief-activities/photos/05.jpg',
  BASE + 'chief-activities/photos/06.jpg',
  BASE + 'chief-activities/photos/07.jpg',
  BASE + 'chief-activities/photos/08.jpg',
  BASE + 'chief-activities/photos/09.jpg',
  BASE + 'chief-activities/photos/10.jpg',
  BASE + 'chief-activities/photos/11.jpg',
  BASE + 'chief-activities/photos/12.jpg',
  BASE + 'chief-activities/photos/13.jpg',
  BASE + 'chief-activities/photos/14.jpg',
  BASE + 'chief-activities/photos/15.jpg',
  BASE + 'chief-activities/photos/16.jpg',
  BASE + 'chief-activities/photos/17.jpg',
  BASE + 'chief-activities/photos/18.jpg',
  BASE + 'chief-activities/photos/19.jpg',
  BASE + 'qr-main.png',
  BASE + 'manifest.json',
  BASE + 'icons/icon-192.png',
  BASE + 'icons/icon-512.png',
  BASE + 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(PAGES.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE)) return;

  // 영상(mp4)은 캐시에 넣지 않고 브라우저·통신사 캐시에 맡긴다 (용량 141MB).
  if (/\.mp4$/i.test(url.pathname)) return;

  // 사진은 네트워크 우선: 사진을 갈아 끼운 뒤에도 방문자가 바로 새 사진을 본다(오프라인은 캐시로).
  if (/\/chief-activities\/photos\//.test(url.pathname)) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((hit) => hit || caches.match(BASE + 'index.html'))
          .then((hit) => hit || new Response('오프라인 상태입니다. 인터넷에 연결한 뒤 다시 열어 주세요.',
            { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit);
    })
  );
});
