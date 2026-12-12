---
title: "12. Flexbox & Grid"
order: 12
readTime: "5 min"
level: "Intermediate"
---

# Flexbox & Grid

Should you reach for Flexbox or CSS Grid when laying out a navbar versus a card gallery—and how can 3 lines of CSS Grid create a fully responsive gallery with zero media queries?

## The Mental Model: 1D Line (Flexbox) vs. 2D Blueprint (Grid)

- **Flexbox** arranges items along **one axis at a time** (a row *or* a column)—perfect for navbars, button groups, and centering items.
- **CSS Grid** controls **rows and columns simultaneously**—perfect for page shells and responsive card grids.

Even inside Flexbox and Grid tracks, every child still obeys the four concentric layers of the **CSS Box Model** before alignment and gap spacing are applied:

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "CSS Box Model: Margin -> Border -> Padding -> Content",
  "caption": "Every Flex or Grid item renders as four concentric layers; box-sizing: border-box keeps padding and border inside the declared width.",
  "items": [
    { "label": "Margin", "sub": "outer spacing", "tone": "default" },
    { "label": "Border", "sub": "element edge", "tone": "amber" },
    { "label": "Padding", "sub": "inner cushion", "tone": "emerald" },
    { "label": "Content", "sub": "text / media box", "tone": "accent" }
  ]
}
```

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

## Key Takeaways

- Choose **Flexbox** for one-dimensional rows or columns (navbars, button groups) and **CSS Grid** for two-dimensional page shells and card galleries.
- `repeat(auto-fit, minmax(260px, 1fr))` builds a fluid, zero-media-query responsive card grid.
- Every flex or grid item still wraps Content, Padding, Border, and Margin inside its track cell.
- Always add `min-width: 0` (or `minmax(0, 1fr)`) on flex/grid children that contain wide `<pre>` blocks or long strings to prevent track blowouts.

## Related Chapters

- [Flexbox Complete](/book/css/flexbox-complete)
- [Grid Complete](/book/css/grid-complete)
- [Flexbox & Grid in Depth](/book/css/flex-grid-depth)

## Practice

1. Build a responsive navbar with logo on the left, links in the middle, and Search button on the right using Flexbox.
2. Create a 6-card responsive gallery using `repeat(auto-fit, minmax(240px, 1fr))` and resize your browser window.
3. Build a classic two-column reader layout (`300px` sidebar + `minmax(0, 1fr)` content) using CSS Grid.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use `display: flex`, `align-items: center`, and `justify-content: space-between` so the three groups distribute across one horizontal row and wrap cleanly on narrow screens:

```css
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 0.75rem 1.5rem;
}

.nav-links {
  display: flex;
  gap: 1.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`auto-fit` calculates how many `240px` columns fit in the container and stretches them equally via `1fr`:

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}
```

As you drag the browser narrower, the grid smoothly drops from 4 columns to 3, 2, and 1 without any `@media` rules.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Using `minmax(0, 1fr)` prevents long code blocks or URLs inside `<main>` from forcing the main column past the viewport edge:

```css
.reader-shell {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 2rem;
  align-items: start;
}
```

</details>
