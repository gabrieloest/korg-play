const CACHE_NAME = 'korg-play-cache-v32';
const BASE_PATH = self.location.pathname.replace(/\/sw\.js$/, '');

const PRECACHE_URLS = [
  `${BASE_PATH}/`,
  `${BASE_PATH}/index.html`,
  `${BASE_PATH}/styles.css`,
  `${BASE_PATH}/app.js`,
  `${BASE_PATH}/manifest.json`,
  `${BASE_PATH}/assets/world_map.webp`,
  `${BASE_PATH}/assets/ui/stone-bg.webp`,
  `${BASE_PATH}/assets/cards/card-back.webp`,
  `${BASE_PATH}/assets/cards/enc_treasure.webp`,
  `${BASE_PATH}/assets/cards/enc_trap.webp`,
  `${BASE_PATH}/assets/cards/enc_shrine.webp`,
  `${BASE_PATH}/assets/cards/enc_event.webp`,
  `${BASE_PATH}/assets/cards/warrior.webp`,
  `${BASE_PATH}/assets/cards/rogue.webp`,
  `${BASE_PATH}/assets/cards/cleric.webp`,
  `${BASE_PATH}/assets/cards/hunter.webp`,
  `${BASE_PATH}/assets/hud/warrior-ok.webp`,
  `${BASE_PATH}/assets/hud/warrior-warn.webp`,
  `${BASE_PATH}/assets/hud/warrior-crit.webp`,
  `${BASE_PATH}/assets/hud/rogue-ok.webp`,
  `${BASE_PATH}/assets/hud/rogue-warn.webp`,
  `${BASE_PATH}/assets/hud/rogue-crit.webp`,
  `${BASE_PATH}/assets/hud/cleric-ok.webp`,
  `${BASE_PATH}/assets/hud/cleric-warn.webp`,
  `${BASE_PATH}/assets/hud/cleric-crit.webp`,
  `${BASE_PATH}/assets/hud/hunter-ok.webp`,
  `${BASE_PATH}/assets/hud/hunter-warn.webp`,
  `${BASE_PATH}/assets/hud/hunter-crit.webp`
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(`${BASE_PATH}/index.html`));
    })
  );
});