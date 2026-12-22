/* JovAc Atelier service worker — installable app shell, offline pages, auto-update + notifications. */
const CACHE_VERSION = "jove-pwcigmf7yh";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;
const RSC_CACHE = `${CACHE_VERSION}-rsc`;
const ASSET_CACHE = `${CACHE_VERSION}-assets`;
const DEFAULT_ICON = "/icons/icon-192.png";

const PRECACHE_STATIC = [
  "/offline.html",
  "/manifest.webmanifest",
  "/icon.svg",
  "/og-image.jpg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

// Warm the main routes (and the JS/CSS/images they reference) on install so the
// installed JovAc Atelier app opens quickly and keeps working when offline.
const PRECACHE_ROUTES = ["/", "/shop", "/build-a-box", "/cart", "/about", "/contact", "/faq", "/download"];

async function fetchAndCache(cache, url) {
  try {
    const response = await fetch(url, { cache: "reload" });
    if (!response || !response.ok || response.status !== 200) return null;
    await cache.put(url, response.clone());
    return response;
  } catch {
    return null;
  }
}

async function precacheRoutes() {
  const pages = await caches.open(PAGES_CACHE);
  const assets = await caches.open(ASSET_CACHE);
  for (const route of PRECACHE_ROUTES) {
    const response = await fetchAndCache(pages, route);
    if (!response) continue;
    const html = (await response.text().catch(() => "")).replace(/&amp;/g, "&");
    const urls = new Set();
    for (const match of html.matchAll(/["'](\/_next\/static\/[^"']+)["']/g)) urls.add(match[1]);
    for (const match of html.matchAll(/["'](\/(?:images|icons|brand)\/[^"'?\s]+)["']/g)) urls.add(match[1]);
    for (const match of html.matchAll(/\/_next\/image\?[^"'\s)]+/g)) {
      const candidate = match[0].replace(/&amp;/g, "&");
      try {
        const parsed = new URL(candidate, self.location.origin);
        const raw = parsed.searchParams.get("url");
        if (!raw) continue;
        const source = /^https?:/.test(raw) ? new URL(raw) : new URL(raw, self.location.origin);
        if (source.origin === self.location.origin) urls.add(source.pathname);
      } catch {
        // ignore malformed image URLs
      }
    }
    await Promise.allSettled(
      [...urls].slice(0, 90).map(async (url) => {
        const assetResponse = await fetchAndCache(assets, url);
        if (!assetResponse || !/\.css(?:$|\?)/.test(url)) return;
        const css = await assetResponse.text().catch(() => "");
        const cssAssets = new Set();
        for (const match of css.matchAll(/url\((?:"|')?(\/_next\/static\/[^)"']+)(?:"|')?\)/g)) cssAssets.add(match[1]);
        await Promise.allSettled([...cssAssets].slice(0, 20).map((assetUrl) => fetchAndCache(assets, assetUrl)));
      }),
    );
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL_CACHE);
      await Promise.allSettled(PRECACHE_STATIC.map((url) => fetchAndCache(shell, url)));
      await precacheRoutes();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Only remove this app's own older caches — never another app's caches.
      await Promise.all(
        keys
          .filter((key) => key.startsWith("jove-") && !key.startsWith(CACHE_VERSION))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

/* -------------------------------- Notifications ------------------------------- */

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: "JovAc Atelier", body: event.data ? event.data.text() : "You have a new update from JovAc Atelier." };
  }
  const title = payload.title || "JovAc Atelier";
  const options = {
    body: payload.body || payload.message || "You have a new update from JovAc Atelier.",
    icon: payload.icon || DEFAULT_ICON,
    badge: payload.badge || DEFAULT_ICON,
    tag: payload.tag || "jove-update",
    renotify: true,
    timestamp: Date.now(),
    data: { url: payload.url || "/", receivedAt: Date.now() },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || "/";
  let target;
  try {
    target = new URL(rawUrl, self.location.origin).href;
  } catch {
    target = new URL("/", self.location.origin).href;
  }
  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of allClients) {
        try {
          if (new URL(client.url).origin === self.location.origin) {
            await client.focus();
            if ("navigate" in client) {
              try {
                await client.navigate(target);
              } catch {
                // ignore navigation failures
              }
            }
            return;
          }
        } catch {
          // try the next client
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});

/* --------------------------------- Fetching --------------------------------- */

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/brand/") ||
    /\.(?:css|js|mjs|woff2?|ttf|otf|png|jpe?g|webp|avif|svg|gif|ico|mp4|webm)$/.test(url.pathname)
  );
}

async function findCachedAsset(request) {
  const assetCache = await caches.open(ASSET_CACHE);
  const direct = await assetCache.match(request);
  if (direct) return direct;
  const shellCache = await caches.open(SHELL_CACHE);
  const shell = await shellCache.match(request);
  if (shell) return shell;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/_next/image")) {
    const raw = url.searchParams.get("url");
    if (raw) {
      try {
        const source = /^https?:/.test(raw) ? new URL(raw) : new URL(raw, self.location.origin);
        if (source.origin === self.location.origin) {
          const sourceCached = await assetCache.match(source.pathname);
          if (sourceCached) return sourceCached;
          const sourceShell = await shellCache.match(source.pathname);
          if (sourceShell) return sourceShell;
        }
      } catch {
        // ignore malformed URLs
      }
    }
  }
  return undefined;
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await findCachedAsset(request);
  if (cached) {
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.status === 200) cache.put(request, response.clone()).catch(() => undefined);
      })
      .catch(() => undefined);
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200 && response.type === "basic") {
      cache.put(request, response.clone()).catch(() => undefined);
    }
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function networkFirst(request, cacheName, fallbackToOffline = false) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200) {
      cache.put(request, response.clone()).catch(() => undefined);
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackToOffline) {
      const url = new URL(request.url);
      const byPath = await caches.match(url.pathname);
      if (byPath) return byPath;
      const shell = await caches.match("/offline.html");
      if (shell) return shell;
    }
    return new Response("You are offline — reopen JovAc Atelier when you're back online.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname === "/sw.js") return;

  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc") || url.pathname.startsWith("/_next/data/")) {
    event.respondWith(networkFirst(request, RSC_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, PAGES_CACHE, true));
    return;
  }

  if (isStaticAsset(url) && !request.headers.has("range")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      return cached || new Response("", { status: 504, statusText: "Offline" });
    }),
  );
});
