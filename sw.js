const CACHE_NAME = "korg-play-cache-v20";
const BASE_PATH = "/korg-play";

const PRECACHE_URLS = [
  `${BASE_PATH}/`,
  `${BASE_PATH}/index.html`,
  `${BASE_PATH}/styles.css`,
  `${BASE_PATH}/app.js`,
  `${BASE_PATH}/manifest.json`,
  `${BASE_PATH}/assets/world_map.webp`,

  // Heróis
  `${BASE_PATH}/assets/cards/warrior.webp`,
  `${BASE_PATH}/assets/cards/rogue.webp`,
  `${BASE_PATH}/assets/cards/cleric.webp`,
  `${BASE_PATH}/assets/cards/hunter.webp`,

  // Monstros Tier 1 (Floresta & Ruínas)
  `${BASE_PATH}/assets/cards/goblin_scout.webp`,
  `${BASE_PATH}/assets/cards/grey_wolf.webp`,
  `${BASE_PATH}/assets/cards/skeleton_guard.webp`,
  `${BASE_PATH}/assets/cards/giant_rat.webp`,

  // Monstros Tier 2 (Minas & Pântano)
  `${BASE_PATH}/assets/cards/kobold_miner.webp`,
  `${BASE_PATH}/assets/cards/cave_spider.webp`,
  `${BASE_PATH}/assets/cards/bullfrog.webp`,
  `${BASE_PATH}/assets/cards/bog_ghoul.webp`,

  // Monstros Tier 3 (Cripta & Torre)
  `${BASE_PATH}/assets/cards/armored_zombie.webp`,
  `${BASE_PATH}/assets/cards/shadow_wraith.webp`,
  `${BASE_PATH}/assets/cards/clay_golem.webp`,
  `${BASE_PATH}/assets/cards/stone_gargoyle.webp`,

  // Monstros Tier 4 (Cidadela & Abismo)
  `${BASE_PATH}/assets/cards/black_knight.webp`,
  `${BASE_PATH}/assets/cards/guard_ogres.webp`,
  `${BASE_PATH}/assets/cards/hellhound.webp`,
  `${BASE_PATH}/assets/cards/abyss_lord.webp`
  
  // Chefes Tier 1 e Tier 2
  `${BASE_PATH}/assets/cards/boss_goblin_king.webp`,
  `${BASE_PATH}/assets/cards/boss_skeleton_captain.webp`,
  `${BASE_PATH}/assets/cards/boss_spider_queen.webp`,
  `${BASE_PATH}/assets/cards/boss_swamp_hydra.webp`,

  // Chefes Tier 3 e Tier 4
  `${BASE_PATH}/assets/cards/boss_lesser_lich.webp`,
  `${BASE_PATH}/assets/cards/boss_runic_golem.webp`,
  `${BASE_PATH}/assets/cards/boss_young_dragon.webp`,
  `${BASE_PATH}/assets/cards/boss_korgar.webp`,
];

const IGNORED_HOSTS = [
  "firebaseio.com",
  "firebasedatabase.app",
  "googleapis.com",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Ignorar requisições externas de API
  if (IGNORED_HOSTS.some((host) => url.hostname.includes(host))) return;
  if (url.origin !== self.location.origin) return;

  const isLocalAsset =
    request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".json") ||
    url.pathname === `${BASE_PATH}` ||
    url.pathname === `${BASE_PATH}/`;

  if (isLocalAsset) {
    // Estratégia Network-First com fallback offline (ignoreSearch: true)
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (request.mode === "navigate") {
              return caches.match(`${BASE_PATH}/index.html`, {
                ignoreSearch: true,
              });
            }
            return new Response("Offline", {
              status: 503,
              statusText: "Offline",
            });
          }),
        ),
    );
  }
});
