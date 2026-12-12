---
title: "26. Workers, Offline & Publishing"
order: 26
readTime: "4 min"
level: "Advanced"
---

# Workers, Offline & Publishing

Why does running a heavy loop in normal browser JavaScript freeze scrolling and button clicks—and how do Progressive Web Apps keep loading even when Wi-Fi drops?

## The Mental Model: Background Threads & Network Gatekeepers

Normally, UI painting and JavaScript share **one main thread**. Offload heavy CPU work to a **Web Worker** (a background thread with no DOM access), and add a **Service Worker** + `manifest.webmanifest` to cache assets for offline resilience and installability.

## Offloading Heavy Work to a Web Worker

```javascript
// worker.js (runs in background thread)
self.onmessage = (event) => {
  const limit = event.data;
  let sum = 0;
  for (let i = 1; i <= limit; i++) sum += i;
  self.postMessage(sum);
};
```

```javascript
// main.js (UI stays 60 FPS!)
const worker = new Worker("worker.js");
worker.postMessage(50_000_000);
worker.onmessage = (e) => console.log("Sum from worker:", e.data);
```

## Web App Manifest & Service Worker Registration

```html
<head>
  <link rel="manifest" href="/manifest.webmanifest" />
</head>
<script>
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js");
    });
  }
</script>
```

## Pre-Launch Publishing Checklist

- Validate semantic structure & headings (no skipped levels).
- Verify all `<img>` tags have `alt`, `width`, and `height`.
- Check `<title>`, `<meta name="description">`, and Open Graph tags on every page.
- Test Lighthouse (Performance, Accessibility, Best Practices, SEO) in DevTools.

## Watch Out: Workers Cannot Touch the DOM

Inside a Web Worker, `document` and `window` do not exist. Workers crunch data and pass clean JSON/typed-array results back via `postMessage()`. Also, Service Workers require **HTTPS** (except `localhost` during development).

## Key Takeaways

- **Web Workers** (`new Worker("worker.js")`) move heavy CPU calculations off the main UI thread so scrolling and clicks stay smooth at 60 FPS.
- Workers cannot access `document` or `window`—they exchange data with the main thread asynchronously via `postMessage()` and `onmessage`.
- **Service Workers** require `https://` (or `localhost`) and pair with `manifest.webmanifest` for offline caching and PWA installation.
- Always run a pre-launch audit covering valid semantics, image `alt`/`width`/`height`, metadata, and Lighthouse scores before publishing.

## Related Chapters

- [Service Workers & PWAs](/book/html/service-workers-pwa)
- [Deploy & Publish](/book/html/deploy-and-publish)
- [Browser APIs](/book/html/12-browser-apis)

## Practice

1. Write a Web Worker that counts prime numbers up to `200,000` while a counter button on the page remains clickable.
2. Create a minimal `manifest.webmanifest` with `name`, `short_name`, `start_url`, and `display: "standalone"`.
3. Run a Lighthouse audit on any local or live page and fix one Accessibility or SEO suggestion.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```js
// prime-worker.js
self.onmessage = ({ data: max }) => {
  let count = 0;
  for (let n = 2; n <= max; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) { prime = false; break; }
    }
    if (prime) count++;
  }
  self.postMessage(count);
};
```

In `main.js`, call `const w = new Worker("prime-worker.js"); w.postMessage(200_000);`—your UI counter button stays instantly responsive while the worker computes in parallel.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```json
{
  "name": "CodeShelf HTML5 App",
  "short_name": "CodeShelf",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#09090b",
  "theme_color": "#f59e0b"
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Open Chrome DevTools -> **Lighthouse**, run a report, and pick an actionable item—such as adding `<meta name="description" content="...">` for SEO or adding a descriptive `<label for="...">` to an unlabeled form input for Accessibility—then re-run to confirm the score increases.

</details>
