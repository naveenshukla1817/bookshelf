---
title: "22. Canvas & SVG"
order: 22
readTime: "3 min"
level: "Advanced"
---

# Canvas & SVG

Why does zooming in 400% on a logo built with `<svg>` stay razor-sharp while a `<canvas>` drawing turns pixelated unless you handle pixel density explicitly?

## The Mental Model: Math Shapes (SVG) vs. Paint on Pixels (Canvas)

- **SVG (Scalable Vector Graphics)** stores mathematical shapes (`<circle>`, `<path>`) directly inside the DOM. Every shape can be styled with CSS and clicked with JS listeners—perfect for icons, charts, and logos.
- **Canvas (`<canvas>`)** is a flat bitmap grid of pixels painted by JavaScript—perfect for 60 FPS games, particle effects, and real-time image manipulation.

## Crisp Inline SVG

```html
<svg width="120" height="48" viewBox="0 0 120 48" role="img" aria-label="CodeShelf badge">
  <rect x="2" y="2" width="116" height="44" rx="10" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2" />
  <circle cx="24" cy="24" r="8" fill="#34d399" />
  <text x="42" y="29" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">READY</text>
</svg>
```

## Painting 2D Graphics on `<canvas>`

```html
<canvas id="chart" width="320" height="140">
  Bar chart showing weekly study minutes.
</canvas>

<script>
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");

  const values = [40, 85, 65, 110];
  values.forEach((height, i) => {
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(20 + i * 70, 120 - height, 44, height);
  });
</script>
```

## Watch Out: Resizing `<canvas>` With CSS Only

Never resize a `<canvas>` purely via CSS (`style="width: 600px"`). CSS stretches the default `300×150` bitmap like a rubber sheet, making lines blurry! Set the HTML `width` and `height` attributes (or scale by `window.devicePixelRatio`) in JavaScript.

## Key Takeaways

- **SVG** is retained-mode vector markup in the DOM—every shape scales infinitely and responds to CSS and DOM event listeners.
- **`<canvas>`** is an immediate-mode pixel bitmap painted via JavaScript's 2D (or WebGL) context—ideal for games, simulations, and heavy frame-by-frame visuals.
- Use `stroke="currentColor"` on inline `<svg>` icons so they automatically inherit CSS `color`.
- Always set `<canvas>` resolution with HTML `width`/`height` attributes (and `devicePixelRatio` scaling), never CSS dimensions alone.

## Related Chapters

- [SVG Deep Dive & Canvas Animation](/book/html/svg-deep-canvas-animation)
- [Browser APIs](/book/html/12-browser-apis)
- [DOM & Events](/book/javascript/04-dom-events)

## Practice

1. Create an inline `<svg>` icon with `viewBox="0 0 24 24"` and `stroke="currentColor"` so it automatically inherits text color from CSS.
2. Draw a 5-bar weekly progress chart on `<canvas>` with labels underneath each bar.
3. Explain in two sentences when you would choose `<svg>` over `<canvas>` (and vice versa).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<svg
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  aria-hidden="true"
>
  <path d="M5 12h14M13 6l6 6-6 6" />
</svg>
```

Because `stroke="currentColor"` is set, changing the parent button's CSS `color` recolors the arrow automatically.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<canvas id="weekly" width="320" height="160">Weekly study chart</canvas>
<script>
  const ctx = document.getElementById("weekly").getContext("2d");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const mins = [30, 55, 40, 80, 65];
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";
  mins.forEach((val, i) => {
    const x = 36 + i * 56;
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(x, 130 - val, 32, val);
    ctx.fillStyle = "#e4e4e7";
    ctx.fillText(days[i], x + 16, 148);
  });
</script>
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Choose `<svg>` for logos, UI icons, and interactive charts with a modest number of shapes because DOM nodes stay resolution-independent, CSS-stylable, and accessible. Choose `<canvas>` when drawing thousands of moving particles, real-time pixel filters, or 60 FPS games where keeping thousands of DOM nodes would slow down layout.

</details>
