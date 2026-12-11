---
title: "22. Canvas & SVG"
order: 22
readTime: "9 min"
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

## Practice

1. Create an inline `<svg>` icon with `viewBox="0 0 24 24"` and `stroke="currentColor"` so it automatically inherits text color from CSS.
2. Draw a 5-bar weekly progress chart on `<canvas>` with labels underneath each bar.
3. Explain in two sentences when you would choose `<svg>` over `<canvas>` (and vice versa).
