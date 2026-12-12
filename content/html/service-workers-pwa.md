---
title: "27. Service Workers, Caching & Manifest"
order: 27
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Service Worker Cache-First vs. Network Fallback Flow",
  "caption": "The Service Worker intercepts fetch events: static assets check caches.match() first and hit the network on miss, while navigation requests fall back to /offline.html when offline.",
  "nodes": [
    { "label": "Page fetch()", "sub": "CSS, JS, or HTML", "tone": "default" },
    { "label": "Service Worker", "sub": "Intercepts request", "tone": "accent" },
    { "label": "caches.match()", "sub": "Check local cache", "tone": "amber" },
    { "label": "Cache Hit", "sub": "Instant offline reply", "tone": "emerald" },
    { "label": "Network Fetch", "sub": "On miss or navigate", "tone": "accent" },
    { "label": "Offline Fallback", "sub": "Serve /offline.html", "tone": "rose" }
  ],
  "edges": ["intercept", "lookup", "hit", "miss", "offline"]
}
```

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

## Key Takeaways

- A Service Worker (`sw.js`) acts as a programmable network proxy over HTTPS/`localhost`, caching assets in `install` and cleaning stale caches in `activate`.
- Pair **Network-First** (with an `/offline.html` fallback) for HTML navigations with **Cache-First** for static CSS, JS, and images.
- A `manifest.webmanifest` file provides app metadata (`name`, `start_url`, `display: "standalone"`, `192x192` & `512x512` icons) to make the site installable as a PWA.
- Always bump your cache version key (`portfolio-v1` -> `portfolio-v2`) or use content-hashed filenames when deploying asset updates.

## Related Chapters

- [Web Workers & Publishing](/book/html/workers-publishing)
- [Browser APIs](/book/html/12-browser-apis)
- [Fetch, HTTP & CORS](/book/javascript/http-fetch-cors)

## Practice

1. Create `manifest.webmanifest` and link it in `<head>`; verify it parses cleanly under Chrome DevTools → **Application → Manifest**.
2. Implement `sw.js` with pre-cached `/offline.html`, then toggle **Offline** in DevTools → **Application → Service Workers** and reload to see your offline fallback.
3. Bump `CACHE` from `v1` to `v2` and confirm `activate` deletes the stale `v1` cache automatically.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Add `<link rel="manifest" href="/manifest.webmanifest" />` inside `<head>`, serve over `http://localhost` or `https://`, and inspect **DevTools -> Application -> Manifest**. Confirm the app name, `start_url`, `display: standalone`, and both `192x192` and `512x512` icons appear with zero installability warnings.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

With `offline.html` in `ASSETS` during `install`, checking **Offline** in **DevTools -> Application -> Service Workers** and reloading causes `fetch(event.request)` to reject and `.catch(() => caches.match("/offline.html"))` to render your custom offline page.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Change `const CACHE = "portfolio-v2";` in `sw.js`, trigger **Update** (or close and reopen tabs), and inspect **Application -> Cache Storage**. The `activate` handler runs `caches.keys()`, deletes `"portfolio-v1"`, and keeps only `"portfolio-v2"`.

</details>
