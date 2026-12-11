---
title: "23. SVG Deep Dive & Canvas Animation"
order: 23
readTime: "10 min"
level: "Advanced"
---

# SVG Deep Dive & Canvas Animation

How do `<path>` strings like `M10 80 Q 95 10 180 80` draw smooth curves in two dozen characters—and how do you animate hundreds of moving particles at a locked 60 FPS on `<canvas>` without stutter?

## The Mental Model: Vector Blueprints vs. Frame-by-Frame Loops

Basic SVG shapes (`<rect>`, `<circle>`) cover boxes and dots, while **`<path>`**, **`<defs>`**, and **`<use>`** turn SVG into a reusable vector system. On `<canvas>`, smooth motion comes from clearing and repainting the frame inside **`requestAnimationFrame()`**, synchronized to the monitor's refresh rate.

## Mastering SVG `<path>`, `<defs>`, `<use>`, and Gradients

Inside a `<path d="...">` attribute, uppercase commands use absolute coordinates (`M` move to, `L` line to, `Q` quadratic curve, `C` cubic Bézier, `Z` close path). Store shared gradients and icons inside `<defs>` and stamp copies cleanly with `<use>`:

```html
<svg width="260" height="120" viewBox="0 0 260 120" role="img" aria-label="Wave and stars">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1d4ed8" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
    <circle id="star" r="4" fill="#fde047" />
  </defs>

  <rect width="260" height="120" rx="12" fill="url(#skyGrad)" />
  <!-- Smooth quadratic curve across the card -->
  <path d="M 0 90 Q 130 40 260 90 L 260 120 L 0 120 Z" fill="rgba(255,255,255,0.2)" />
  <use href="#star" x="45" y="30" />
  <use href="#star" x="210" y="25" />
</svg>
```

## 60 FPS `<canvas>` Animation With `requestAnimationFrame`

Never animate `<canvas>` with `setInterval`—it drifts out of sync with browser repaints and wastes CPU when tabs are hidden. Use `requestAnimationFrame(loop)` and calculate movement using **delta time (`dt`)** so animation speed stays identical on 60 Hz and 144 Hz screens:

```html
<canvas id="stage" width="400" height="140"></canvas>
<script>
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  let x = 20, vx = 140, last = performance.now();

  function tick(now) {
    const dt = (now - last) / 1000; // seconds since last frame
    last = now;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    x += vx * dt;
    if (x > canvas.width - 16 || x < 16) vx *= -1;

    ctx.beginPath();
    ctx.arc(x, 70, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
</script>
```

## Watch Out: Forgetting `ctx.beginPath()` Inside an Animation Loop

If you omit `ctx.beginPath()` before drawing shapes in `requestAnimationFrame`, Canvas keeps appending every frame's geometry to the same giant path—causing stroke thickness bugs and exponential memory/CPU slowdowns within seconds. Always call `ctx.clearRect(...)` and `ctx.beginPath()` per frame!

## Practice

1. Create an SVG badge using `<defs>` for a `<linearGradient>`, a `<path>` ribbon curve, and three `<use>` instances of a reusable icon shape.
2. Build a 60 FPS `<canvas>` animation of 5 bouncing circles with delta-time (`dt`) physics using `requestAnimationFrame`.
3. Respect `window.matchMedia("(prefers-reduced-motion: reduce)")` in your canvas script so motion-sensitive users see a static frame.
