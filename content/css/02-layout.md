---
title: "12. Flexbox & Grid"
order: 12
readTime: "10 min"
level: "Intermediate"
---

# Flexbox & Grid

Should you reach for Flexbox or CSS Grid when laying out a navbar versus a card gallery—and how can 3 lines of CSS Grid create a fully responsive gallery with zero media queries?

## The Mental Model: 1D Line (Flexbox) vs. 2D Blueprint (Grid)

- **Flexbox** arranges items along **one axis at a time** (a row *or* a column)—perfect for navbars, button groups, and centering items.
- **CSS Grid** controls **rows and columns simultaneously**—perfect for page shells and responsive card grids.

## Flexbox Essentials

```css
.navbar {
  display: flex;
  align-items: center;       /* vertical alignment across cross axis */
  justify-content: space-between;
  flex-wrap: wrap;           /* wrap cleanly on small screens */
  gap: 1rem;
}

.center-stage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 240px;
}
```

## CSS Grid Responsive Magic (Zero Media Queries!)

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}
```

Read that line aloud: *"Fit as many columns as possible where each column is at least `260px`, and stretch them equally (`1fr`) to fill any leftover space."*

## Watch Out: `min-width: auto` Overflow Inside Flex/Grid Items

If a grid or flex child holds a wide `<pre>` code block or long URL, it can blow out the entire column width! Add `min-width: 0` on the flex/grid child (or `minmax(0, 1fr)` in Grid) so long content scrolls cleanly instead of breaking the layout.

## Practice

1. Build a responsive navbar with logo on the left, links in the middle, and Search button on the right using Flexbox.
2. Create a 6-card responsive gallery using `repeat(auto-fit, minmax(240px, 1fr))` and resize your browser window.
3. Build a classic two-column reader layout (`300px` sidebar + `minmax(0, 1fr)` content) using CSS Grid.
