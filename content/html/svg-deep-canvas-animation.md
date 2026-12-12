---
title: "23. SVG Deep Dive & Canvas Animation"
order: 23
readTime: "5 min"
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

## Key Takeaways

- SVG `<path d="...">` commands (`M`, `L`, `Q`, `C`, `Z`) draw arbitrary scalable curves, while `<defs>` and `<use>` reuse gradients and icons cleanly.
- Drive smooth 60–144 FPS `<canvas>` motion with `requestAnimationFrame()` and delta time (`dt`), never `setInterval()`.
- Always call `ctx.clearRect(...)` and `ctx.beginPath()` on every animation frame to prevent path accumulation and memory/CPU degradation.
- Honor `prefers-reduced-motion: reduce` so motion-sensitive users see a comfortable static frame.

## Related Chapters

- [Canvas & SVG Basics](/book/html/11-canvas-svg)
- [Browser APIs](/book/html/12-browser-apis)
- [DOM & Events](/book/javascript/04-dom-events)

## Practice

1. Create an SVG badge using `<defs>` for a `<linearGradient>`, a `<path>` ribbon curve, and three `<use>` instances of a reusable icon shape.
2. Build a 60 FPS `<canvas>` animation of 5 bouncing circles with delta-time (`dt`) physics using `requestAnimationFrame`.
3. Respect `window.matchMedia("(prefers-reduced-motion: reduce)")` in your canvas script so motion-sensitive users see a static frame.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<svg width="240" height="80" viewBox="0 0 240 80" role="img" aria-label="Gold badge">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#fde047" />
    </linearGradient>
    <circle id="dot" r="5" fill="#fff" />
  </defs>
  <rect width="240" height="80" rx="12" fill="url(#gold)" />
  <path d="M 0 55 Q 120 25 240 55 L 240 80 L 0 80 Z" fill="rgba(0,0,0,0.15)" />
  <use href="#dot" x="40" y="24" />
  <use href="#dot" x="120" y="24" />
  <use href="#dot" x="200" y="24" />
</svg>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```js
const balls = Array.from({ length: 5 }, (_, i) => ({ x: 30 + i * 60, y: 70, vx: 90 + i * 25 }));
let prev = performance.now();
function loop(now) {
  const dt = (now - prev) / 1000;
  prev = now;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const b of balls) {
    b.x += b.vx * dt;
    if (b.x > canvas.width - 12 || b.x < 12) b.vx *= -1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```js
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
drawFrame(0);
if (!reducedMotion) {
  requestAnimationFrame(loop);
}
```

Checking `prefers-reduced-motion` draws one clean initial frame without starting the continuous animation loop.

</details>
