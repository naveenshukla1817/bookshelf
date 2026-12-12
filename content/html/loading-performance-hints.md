---
title: "19. Loading Performance & Resource Hints"
order: 19
readTime: "4 min"
level: "Intermediate"
---

# Loading Performance & Resource Hints

Why does a hero image sometimes sit waiting behind ten tiny footer icons—and how can a few HTML attributes cut your Largest Contentful Paint (LCP) in half without touching JavaScript?

## The Mental Model: Controlling Network Priority From HTML

Browsers discover resources as they parse HTML top-to-bottom, guessing what is urgent. With HTML resource hints and loading attributes, you explicitly tell the browser which hero assets deserve **high priority** right now, which offscreen media can wait, and which dimensions to reserve so the page never jumps.

## Core Web Vitals: LCP & CLS in HTML

- **LCP (Largest Contentful Paint)**: Measures when the main hero image or headline finishes rendering (target: **≤ 2.5 s**).
- **CLS (Cumulative Layout Shift)**: Measures unexpected layout jumps as images load (target: **≤ 0.1**). Always include `width` and `height` on `<img>` and `<video>` so the browser reserves the exact aspect-ratio box before bytes arrive.

## Priority Attributes: `fetchpriority`, `decoding`, and `loading`

| Attribute | Best On | What It Does |
| :--- | :--- | :--- |
| `fetchpriority="high"` | Above-the-fold hero `<img>` | Boosts download queue priority ahead of other images |
| `loading="lazy"` | Below-the-fold images / `<iframe>` | Defers fetching until user scrolls near the element |
| `decoding="async"` | Large offscreen images | Decodes image off the main UI thread to keep scrolling smooth |

```html
<!-- Hero image: eager + high priority + explicit dimensions (prevents CLS) -->
<img
  src="hero-1200.webp"
  alt="Developer workspace setup"
  width="1200"
  height="675"
  fetchpriority="high"
  decoding="sync"
/>

<!-- Below-the-fold gallery image: lazy + async -->
<img
  src="gallery-01.webp"
  alt="Project screenshot"
  width="800"
  height="500"
  loading="lazy"
  decoding="async"
/>
```

## Resource Hints in `<head>`: `preload`, `prefetch`, `preconnect`, `dns-prefetch`

```html
<head>
  <!-- 1. Open full TCP+TLS connection early for critical external origins -->
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <!-- 2. Lightweight fallback DNS lookup for secondary origins -->
  <link rel="dns-prefetch" href="https://cdn.example.com" />
  <!-- 3. Fetch critical current-page font or hero image immediately -->
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
  <!-- 4. Low-priority fetch for the likely NEXT page the user clicks -->
  <link rel="prefetch" href="/projects.html" />
</head>
```

## Watch Out: Putting `loading="lazy"` on Your Hero Image

Never add `loading="lazy"` to your above-the-fold hero `<img>`! Lazy loading forces the browser to wait for layout calculation before even starting the image download, destroying your LCP score. Keep hero images eager (`loading="eager"`, the default) with `fetchpriority="high"`.

## Key Takeaways

- Target **LCP ≤ 2.5 s** and **CLS ≤ 0.1** by reserving image dimensions (`width` and `height`) and prioritizing above-the-fold media.
- Mark your hero image with `fetchpriority="high"` and never put `loading="lazy"` on above-the-fold images.
- Defer offscreen images and embeds with `loading="lazy"` and `decoding="async"`.
- Use `<link rel="preconnect">` for critical external origins, `<link rel="preload">` for current-page fonts/heroes, and `<link rel="prefetch">` for likely next-page navigations.

## Related Chapters

- [Responsive Images](/book/html/08-responsive-images)
- [Head Metadata & Script Loading](/book/html/06-head-metadata)
- [Service Workers & PWAs](/book/html/service-workers-pwa)

## Practice

1. Audit a sample page with a hero banner and 6 below-the-fold cards; add `fetchpriority="high"` to the hero and `loading="lazy" decoding="async"` to the cards.
2. Add `width` and `height` attributes to every `<img>` and confirm in Chrome DevTools (**Network → Slow 3G**) that the layout no longer jumps while images stream in.
3. Add a `<link rel="preload" as="font" crossorigin>` and `<link rel="preconnect">` hint in `<head>` and verify in DevTools that the font starts downloading at the top of the waterfall.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<img src="hero.webp" alt="Hero banner" width="1200" height="630" fetchpriority="high" />
<!-- Below the fold -->
<img src="card-1.webp" alt="Project 1" width="600" height="400" loading="lazy" decoding="async" />
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Because HTML provides intrinsic `width` and `height`, CSS (`img { height: auto; max-width: 100%; }`) calculates the exact aspect ratio immediately during Layout, keeping CLS at `0.00` even while bytes trickle in under **Slow 3G**.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
```

`crossorigin` is mandatory even for same-origin font preloads because CSS font fetches always use CORS mode—without it, the browser downloads the font twice!

</details>
