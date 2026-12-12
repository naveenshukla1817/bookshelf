---
title: "16. Responsive Design"
order: 16
readTime: "5 min"
level: "Intermediate"
---

# Responsive Design

Why do many developers write mobile styles *first* and only layer `@media (min-width: ...)` on top—instead of starting with desktop and fighting to shrink everything down later?

## The Mental Model: Mobile-First Is Progressive Enhancement

A single column works naturally on every phone with almost zero CSS. Writing mobile defaults first and progressively expanding into multi-column grids at wider breakpoints keeps stylesheets tiny and clean!

```diagram
{
  "type": "flow",
  "title": "Responsive Breakpoint & Container Query Flow",
  "caption": "Start with a fluid single-column base, expand page shells at @media breakpoints, and let individual cards adapt via @container.",
  "nodes": [
    { "label": "Mobile Base", "sub": "1-col default", "tone": "default" },
    { "label": "@media >= 768px", "sub": "viewport shell", "tone": "accent" },
    { "label": "@media >= 1024px", "sub": "wide grid tracks", "tone": "emerald" },
    { "label": "@container", "sub": "card-level adapt", "tone": "amber" }
  ],
  "edges": ["expand", "scale", "refine"]
}
```

## Viewport Setup & Mobile-First Breakpoints

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

```css
/* Base (mobile): single stacked column */
.layout {
  display: grid;
  gap: 1.5rem;
  padding: 1rem;
}

/* Tablet and up */
@media (min-width: 768px) {
  .layout {
    grid-template-columns: 280px minmax(0, 1fr);
    padding: 2rem;
  }
}

/* Modern range syntax (supported in modern browsers) */
@media (width >= 1024px) {
  .layout {
    max-width: 1200px;
    margin-inline: auto;
  }
}
```

## Responsive Media Without Distortion

```css
img, video, svg {
  display: block;
  max-width: 100%;
  height: auto;
}

.cover-thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;  /* crops cleanly without squishing faces! */
}
```

## Watch Out: Testing Only Fixed Phone Presets

Users don't only view sites at `375px` and `1440px`—drag your browser edge smoothly from `320px` to `1400px` and fix layouts wherever content starts feeling cramped (let **content** dictate breakpoints, not specific phone models).

## Key Takeaways

- Mobile-first CSS starts with an unstyled single-column base and layers `min-width` media queries only when space opens up.
- Always include `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` so mobile browsers render at CSS pixel width instead of zooming out.
- Pair `max-width: 100%; height: auto` with `aspect-ratio` and `object-fit: cover` so responsive media never distorts or causes layout shift.
- Choose breakpoints based on where your content feels cramped rather than chasing specific device widths, and combine page-level `@media` with component-level `@container` rules.

## Related Chapters

- [Responsive Part 2: Interaction & Print](/book/css/responsive-part-2)
- [Modern CSS](/book/css/modern-css)
- [Responsive Images (HTML)](/book/html/08-responsive-images)

## Practice

1. Build a responsive article + sidebar layout that stacks cleanly below `800px` and splits into two columns at `min-width: 800px`.
2. Add `aspect-ratio: 16 / 9` and `object-fit: cover` to a thumbnail grid so mismatched photos align uniformly.
3. Hide non-essential decorative badges below `640px` while keeping core content and navigation accessible.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Default `.article-layout` to a single-column Grid and introduce the `260px` sidebar track only once the viewport reaches `800px`:

```css
.article-layout {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 800px) {
  .article-layout {
    grid-template-columns: minmax(0, 1fr) 260px;
    align-items: start;
  }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Setting `width: 100%`, `aspect-ratio: 16 / 9`, and `object-fit: cover` locks every image container to identical proportions and crops overflow cleanly around the center:

```css
.thumb-grid img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 10px;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Hide decorative badges by default on small viewports and reveal them above `640px`, keeping interactive links and headings visible at all sizes:

```css
.promo-badge {
  display: none;
}

@media (min-width: 640px) {
  .promo-badge {
    display: inline-flex;
  }
}
```

</details>
