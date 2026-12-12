---
title: "18. Responsive Images"
order: 18
readTime: "4 min"
level: "Intermediate"
---

# Responsive Images

Why would sending a 4K desktop photo (`3 MB`) to a phone on 4G waste bandwidth and hurt your Google ranking—and how can HTML automatically choose the tiniest sharp image?

## The Mental Model: Right Resolution, Right Format, Right Crop

A phone screen needs a `400px` wide image, while a 2x Retina desktop monitor needs `1600px`. Instead of shipping one giant file to everyone, you give the browser a **menu of sizes and formats** (`srcset`, `sizes`, `<picture>`), and it picks the single best file before downloading!

## Resolution Switching (`srcset` + `sizes`)

```html
<img
  src="hero-800.jpg"
  srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 800px"
  alt="Developer desk setup"
  width="1600"
  height="900"
  fetchpriority="high"
/>
```

- `400w` tells the browser the image's natural pixel width.
- `sizes` tells the browser how wide the image will render on screen at each breakpoint so it can pick the exact right file *before CSS even finishes loading*.

```diagram
{
  "type": "flow",
  "title": "How the Browser Selects an Image from srcset",
  "caption": "Before downloading any image, the preload scanner combines sizes, viewport width, and device pixel ratio (DPR) to pick the single best candidate.",
  "nodes": [
    { "label": "Parse srcset/sizes", "sub": "400w, 800w, 1600w", "tone": "default" },
    { "label": "Check Viewport", "sub": "Slot width x DPR", "tone": "amber" },
    { "label": "Pick Candidate", "sub": "Smallest sharp match", "tone": "accent" },
    { "label": "Fetch Once", "sub": "Save mobile bytes", "tone": "emerald" }
  ],
  "edges": ["read", "multiply", "download"]
}
```

## Art Direction & Next-Gen Formats (`<picture>`)

Use `<picture>` when you want **different crops** on mobile vs. desktop, or to serve ultra-light `AVIF` / `WebP` with a `JPEG` fallback.

```html
<picture>
  <source srcset="banner-desktop.avif" media="(min-width: 800px)" type="image/avif" />
  <source srcset="banner-mobile.avif" type="image/avif" />
  <source srcset="banner-mobile.webp" type="image/webp" />
  <img src="banner-mobile.jpg" alt="Summer coding bootcamp" width="800" height="500" loading="lazy" />
</picture>
```

## Watch Out: Putting `loading="lazy"` on Your Hero Image

`loading="lazy"` is awesome for images down the page—but putting it on the main hero image at the top delays your **Largest Contentful Paint (LCP)**! On hero images, omit `loading="lazy"` and add `fetchpriority="high"`.

## Key Takeaways

- Provide multiple image resolutions with `srcset` (`w` descriptors) and `sizes` so mobile devices never download oversized desktop files.
- Use `<picture>` with `<source>` when you need art direction (`media` crops) or progressive modern formats (`image/avif` -> `image/webp` -> `jpg`).
- Reserve `loading="lazy"` for below-the-fold images; keep hero/LCP images eager with `fetchpriority="high"`.
- Always include `width` and `height` attributes so the browser reserves aspect-ratio space before decoding finishes.

## Related Chapters

- [Text, Links & Images](/book/html/02-text-links-images)
- [Loading & Performance Hints](/book/html/loading-performance-hints)
- [CSS Responsive Design](/book/css/03-responsive-design)

## Practice

1. Write an `<img>` tag using `srcset` (`400w`, `800w`, `1200w`) and `sizes` for a two-column desktop grid that collapses to 1 column under `700px`.
2. Build a `<picture>` block that serves `.avif`, falls back to `.webp`, and ends with `.jpg`.
3. Inspect the Network tab in DevTools while resizing the viewport to watch which candidate file the browser chooses.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<img
  src="card-800.jpg"
  srcset="card-400.jpg 400w, card-800.jpg 800w, card-1200.jpg 1200w"
  sizes="(max-width: 699px) 100vw, 50vw"
  alt="Responsive layout preview"
  width="1200"
  height="800"
  loading="lazy"
/>
```

Under `700px` the slot is `100vw`; at `700px` and above each card occupies `50vw` of the two-column grid.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<picture>
  <source srcset="feature.avif" type="image/avif" />
  <source srcset="feature.webp" type="image/webp" />
  <img src="feature.jpg" alt="Product showcase" width="900" height="600" />
</picture>
```

The browser picks the first `<source>` whose `type` it supports and falls back to the `<img>` `.jpg` in older clients.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Open DevTools **Network** (filter by **Img**), check **Disable cache**, and start at a narrow `375px` `1x` viewport to observe `card-400.jpg` loading. Widen the viewport or switch to a `2x` DPR device preset and reload to see the browser upgrade to `card-800.jpg` or `card-1200.jpg`.

</details>
