---
title: "14. Grid Complete"
order: 14
readTime: "5 min"
level: "Intermediate"
---

# Grid Complete

What is the subtle difference between `auto-fill` and `auto-fit` when only two cards sit in a wide grid—and how can `grid-auto-flow: dense` pack mismatched Bento tiles without leaving awkward holes?

## The Mental Model: A Two-Dimensional Coordinate Canvas

While Flexbox flows items onto a single wrapping line, CSS Grid draws an invisible **coordinate grid of tracks and cells** first, then places or spans items inside it.

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "CSS Grid Tracks & 2D Cells",
  "caption": "A 4-track row (repeat(4, minmax(0, 1fr))) lets a featured tile span columns 1-2 (grid-column: span 2) between grid lines 1 and 3.",
  "items": [
    { "label": "Col 1", "sub": "span 2", "tone": "accent" },
    { "label": "Col 2", "sub": "span 2", "tone": "accent" },
    { "label": "Col 3", "sub": "1fr", "tone": "emerald" },
    { "label": "Col 4", "sub": "1fr", "tone": "default" }
  ],
  "highlightRange": [0, 1],
  "pointersTop": [
    { "index": 0, "label": "line 1", "tone": "amber" },
    { "index": 2, "label": "line 3", "tone": "amber" }
  ]
}
```

## `auto-fill` vs. `auto-fit` and Implicit Tracks

```css
/* auto-fit collapses empty trailing tracks -> 2 cards stretch across full width */
.cards-fit {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

/* auto-fill preserves empty tracks -> 2 cards stay ~220px wide on the left */
.cards-fill {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}
```

When items overflow into rows you didn't explicitly define, **implicit track properties** govern them:

```css
.bento-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 140px;       /* Uniform height for auto-generated rows */
  grid-auto-flow: row dense;   /* Backfill smaller tiles into earlier gaps! */
  gap: 1rem;
}
```

## Spanning Cells & Alignment Shorthands

```css
.bento-featured {
  grid-column: span 2;         /* Span 2 columns from wherever placed */
  grid-row: span 2;            /* Span 2 rows */
}

.bento-banner {
  grid-column: 1 / -1;         /* Stretch from first line to very last line */
}

/* Center anything in 2 lines with place-items (align-items + justify-items) */
.hero-overlay {
  display: grid;
  place-items: center;
}
```

| Shorthand | Combines | Controls |
| :--- | :--- | :--- |
| `place-items` | `align-items` + `justify-items` | Content inside each grid cell |
| `place-content` | `align-content` + `justify-content` | Entire grid tracks inside container |
| `place-self` | `align-self` + `justify-self` | One single grid item inside its cell |

## Watch Out: `1fr` Without `minmax(0, 1fr)` Allows Blowouts

Using `repeat(3, 1fr)` sets a hidden minimum of `auto`, meaning an unbreakable code snippet inside column 2 can push that column wider than the others. Prefer `repeat(3, minmax(0, 1fr))` for rock-solid equal columns.

## Key Takeaways

- `auto-fit` collapses empty trailing tracks so existing cards stretch across the row, whereas `auto-fill` preserves empty column slots.
- `grid-auto-rows` and `grid-auto-flow: row dense` create uniform Bento grids that automatically backfill smaller tiles into earlier gaps.
- `grid-column: span 2` and `1 / -1` span tracks cleanly without hardcoding total column counts in child rules.
- Always write `minmax(0, 1fr)` instead of bare `1fr` when columns contain long code blocks or URLs.

## Related Chapters

- [Flexbox & Grid](/book/css/02-layout)
- [Flexbox & Grid in Depth](/book/css/flex-grid-depth)
- [Flexbox Complete](/book/css/flexbox-complete)

## Practice

1. Render 2 cards inside a `1000px` container and toggle between `auto-fit` and `auto-fill` to see the exact difference.
2. Build a 4-column Bento grid with `grid-auto-rows: 130px`, `grid-auto-flow: dense`, one `2x2` hero tile, and a full-width `1 / -1` footer tile.
3. Perfectly center a modal dialog over a viewport using `display: grid; place-items: center; min-height: 100dvh;`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

With two cards in a `1000px` container using `minmax(220px, 1fr)`, four `220px` slots fit across:

- `auto-fit` collapses the 2 empty tracks to `0px` and stretches the 2 cards to ~`492px` each.
- `auto-fill` keeps all 4 tracks alive, leaving the 2 cards at ~`238px` on the left and two blank column slots on the right.

```css
.grid-fit  { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.grid-fill { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Define 4 equal safe columns, uniform implicit row heights, and dense auto-placement:

```css
.bento {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 130px;
  grid-auto-flow: row dense;
  gap: 1rem;
}

.bento-hero   { grid-column: span 2; grid-row: span 2; }
.bento-footer { grid-column: 1 / -1; }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`place-items: center` combines `align-items: center` and `justify-items: center` on a full-viewport Grid overlay:

```css
.modal-backdrop {
  position: fixed;
  inset: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 0.65);
}
```

</details>
