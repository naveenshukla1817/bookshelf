---
title: "15. Flexbox & Grid in Depth"
order: 15
readTime: "10 min"
level: "Intermediate"
---

# Flexbox & Grid in Depth

Why does `flex: 1` sometimes produce unequal column widths—and how can CSS `subgrid` align buttons across three cards even when one card's title wraps to two lines?

## The Mental Model: Content-Driven Sizing vs. Rigid Tracks

In Flexbox, `flex: 1` expands `flex-grow: 1; flex-shrink: 1; flex-basis: 0%`—giving items equal width *before* content. Without `flex-basis: 0`, items start at their text width and grow unevenly! In Grid, `grid-template-areas` and `subgrid` keep multi-row cards razor-aligned.

## Mastering `flex` Shorthand & Sticky Footers

```css
/* Keep a card's footer button pinned to the bottom regardless of text length */
.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card-action {
  margin-top: auto;  /* pushes button straight to the bottom! */
}
```

## Named Grid Areas & `subgrid`

```css
.dashboard {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  grid-template-areas:
    "nav main"
    "nav footer";
  gap: 1.5rem;
}

.sidebar { grid-area: nav; }
.content { grid-area: main; }

/* Align internal rows across sibling cards */
.pricing-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.plan {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 3;  /* heading, feature list, and CTA align horizontally! */
}
```

## Watch Out: `order` Breaking Keyboard Accessibility

Changing visual order with CSS `order: -1` or `flex-direction: row-reverse` does **not** change DOM `Tab` order! Keyboard users will jump backward unexpectedly across the screen. Fix visual order directly in HTML whenever possible.

## Practice

1. Build a 3-card row where each card has different paragraph lengths, and pin every card's `"Read more"` button to the bottom using `margin-top: auto`.
2. Align headings, descriptions, and buttons across 3 cards using `grid-template-rows: subgrid`.
3. Create a dashboard shell with `grid-template-areas` that switches to a single stacked column on narrow screens.
