---
title: "27. Service Workers, Caching & Manifest"
order: 27
readTime: "10 min"
level: "Advanced"
---

# Service Workers, Caching & Manifest

How can a website keep loading your portfolio and custom offline page even in airplane mode—and let visitors install it onto their phone's home screen like a native app?

## The Mental Model: Programmable Network Proxy + App Metadata

A **Service Worker (`sw.js`)** sits between your web page and the internet, intercepting `fetch` requests so you decide whether to serve from Cache Storage or the network. A **Web App Manifest (`manifest.webmanifest`)** supplies the app's name, theme color, and icons so browsers offer an "Install App" prompt.

## Registering & Writing a Real `sw.js`

Register the Service Worker from your main HTML/JS (requires **HTTPS** or `localhost`):

```html
<link rel="manifest" href="/manifest.webmanifest" />
<script>
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js");
    });
  }
</script>
```

Inside `sw.js`, handle `install` (pre-cache shell + offline page), `activate` (clean old caches), and `fetch`:

```js
// sw.js
const CACHE = "portfolio-v1";
const ASSETS = ["/", "/index.html", "/styles.css", "/offline.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    // Network-first for HTML pages, with offline.html fallback
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/offline.html"))
    );
    return;
  }
  // Cache-first for static CSS/JS/images
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
```

## Choosing a Caching Strategy

| Strategy | Behavior | Best For |
| :--- | :--- | :--- |
| **Cache-First** | Serves cached file immediately; hits network only on miss | Versioned CSS, JS, fonts, icons |
| **Network-First** | Tries live network first; falls back to cache if offline | HTML pages, news feeds, API data |

## Installable PWA Manifest (`manifest.webmanifest`)

```json
{
  "name": "Asha Rao Portfolio",
  "short_name": "AshaDev",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

## Watch Out: Forgetting to Bump the Cache Version (`portfolio-v1` → `v2`)

If you edit `styles.css` on your server without bumping `CACHE = "portfolio-v2"` in `sw.js`, returning visitors using a Cache-First strategy will keep seeing the old stylesheet forever! Always bump the cache name (or use content-hashed filenames) on every release.

## Practice

1. Create `manifest.webmanifest` and link it in `<head>`; verify it parses cleanly under Chrome DevTools → **Application → Manifest**.
2. Implement `sw.js` with pre-cached `/offline.html`, then toggle **Offline** in DevTools → **Application → Service Workers** and reload to see your offline fallback.
3. Bump `CACHE` from `v1` to `v2` and confirm `activate` deletes the stale `v1` cache automatically.
