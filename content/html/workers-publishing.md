---
title: "17. Workers, Offline & Publishing"
order: 17
readTime: "9 min"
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

## Practice

1. Write a Web Worker that counts prime numbers up to `200,000` while a counter button on the page remains clickable.
2. Create a minimal `manifest.webmanifest` with `name`, `short_name`, `start_url`, and `display: "standalone"`.
3. Run a Lighthouse audit on any local or live page and fix one Accessibility or SEO suggestion.
