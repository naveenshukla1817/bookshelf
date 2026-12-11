---
title: "16. Responsive Design"
order: 16
readTime: "9 min"
level: "Intermediate"
---

# Responsive Design

Why do many developers write mobile styles *first* and only layer `@media (min-width: ...)` on top—instead of starting with desktop and fighting to shrink everything down later?

## The Mental Model: Mobile-First Is Progressive Enhancement

A single column works naturally on every phone with almost zero CSS. Writing mobile defaults first and progressively expanding into multi-column grids at wider breakpoints keeps stylesheets tiny and clean!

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

## Practice

1. Build a responsive article + sidebar layout that stacks cleanly below `800px` and splits into two columns at `min-width: 800px`.
2. Add `aspect-ratio: 16 / 9` and `object-fit: cover` to a thumbnail grid so mismatched photos align uniformly.
3. Hide non-essential decorative badges below `640px` while keeping core content and navigation accessible.
