---
title: "18. Responsive Images"
order: 18
readTime: "9 min"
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

## Practice

1. Write an `<img>` tag using `srcset` (`400w`, `800w`, `1200w`) and `sizes` for a two-column desktop grid that collapses to 1 column under `700px`.
2. Build a `<picture>` block that serves `.avif`, falls back to `.webp`, and ends with `.jpg`.
3. Inspect the Network tab in DevTools while resizing the viewport to watch which candidate file the browser chooses.
