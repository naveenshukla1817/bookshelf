---
title: "14. Grid Complete"
order: 14
readTime: "10 min"
level: "Intermediate"
---

# Grid Complete

What is the subtle difference between `auto-fill` and `auto-fit` when only two cards sit in a wide grid—and how can `grid-auto-flow: dense` pack mismatched Bento tiles without leaving awkward holes?

## The Mental Model: A Two-Dimensional Coordinate Canvas

While Flexbox flows items onto a single wrapping line, CSS Grid draws an invisible **coordinate grid of tracks and cells** first, then places or spans items inside it.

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

## Practice

1. Render 2 cards inside a `1000px` container and toggle between `auto-fit` and `auto-fill` to see the exact difference.
2. Build a 4-column Bento grid with `grid-auto-rows: 130px`, `grid-auto-flow: dense`, one `2x2` hero tile, and a full-width `1 / -1` footer tile.
3. Perfectly center a modal dialog over a viewport using `display: grid; place-items: center; min-height: 100dvh;`.
