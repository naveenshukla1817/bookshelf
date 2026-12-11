---
title: "20. Visual Effects & 3D"
order: 20
readTime: "10 min"
level: "Advanced"
---

# Visual Effects & 3D

How can CSS flip a playing card cleanly in 3D space without its back text showing mirrored through the front—and how do `clip-path`, `mask-image`, and conic gradients build progress rings and spotlights without SVGs?

## The Mental Model: Depth Camera, Stencils, and Alpha Masks

2D transforms slide flat paper across a table. Adding `perspective` places a **camera** in front of the page so `rotateY()` and `translateZ()` distort naturally in 3D. Meanwhile, `clip-path` cuts hard geometric shapes, and `mask-image` fades visibility using alpha gradients.

## 3D Flip Cards With `perspective` & `backface-visibility`

```css
.flip-scene {
  perspective: 1000px;               /* Camera distance; smaller = stronger distortion */
}

.flip-card {
  position: relative;
  transform-style: preserve-3d;      /* Keep children in shared 3D space */
  transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
}

.flip-scene:hover .flip-card {
  transform: rotateY(180deg);
}

.flip-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;       /* Hide rear side when rotated away */
}

.flip-back {
  transform: rotateY(180deg);        /* Pre-rotate back face so it reads right-side up */
}
```

## Stencils, Masks, and Blend Modes

```css
/* Diagonal hero banner cut with clip-path */
.angled-hero {
  clip-path: polygon(0 0, 100% 0, 100% 88%, 0 100%);
}

/* Smooth fade-out at bottom of long preview */
.fade-preview {
  mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
}

/* Blend texture or watermark seamlessly over imagery */
.photo-badge {
  mix-blend-mode: screen;
}
```

## Radial & Conic Gradients (Zero-SVG Progress Rings!)

```css
/* Conic gradient sweeps around a center point like clock hands */
.progress-ring {
  --pct: 72%;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background:
    radial-gradient(closest-side, #09090b 78%, transparent 80%),
    conic-gradient(#3b82f6 var(--pct), #27272a 0);
}
```

## Watch Out: Missing `transform-style: preserve-3d` Flattens Your Scene

If you forget `transform-style: preserve-3d` on `.flip-card`, browsers flatten both `.flip-face` children into a single 2D plane before rotating—so `backface-visibility: hidden` never reveals `.flip-back`!

## Practice

1. Build an interactive 3D flip card with front/back faces using `perspective: 900px`, `preserve-3d`, and `backface-visibility: hidden`.
2. Create a horizontal marquee or scroll container that softly fades both edges using `mask-image: linear-gradient(...)`.
3. Build a reusable `.progress-ring` component driven by a single `--pct` custom property and `conic-gradient()`.
