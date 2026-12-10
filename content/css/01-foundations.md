---
title: "01. CSS Foundations"
order: 1
readTime: "8 min"
level: "Beginner"
---

# CSS Foundations

Why does adding `padding: 20px` to a `width: 300px` box suddenly blow it up to `340px` and break your layout—and how does a single CSS rule fix that forever?

## The Mental Model: Every HTML Element Is a Rectangular Box

CSS paints every element on screen as four concentric layers from inside out: **Content → Padding → Border → Margin**. Once you see the Box Model, spacing bugs vanish!

```html
<!-- Link an external stylesheet inside <head> -->
<link rel="stylesheet" href="styles.css" />
```

```css
/* Universal reset: make width include padding + border! */
*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  width: 320px;           /* stays 320px even with padding & border! */
  padding: 1.5rem;        /* breathing room INSIDE the border */
  border: 1px solid #27272a;
  margin: 1rem auto;      /* space OUTSIDE the border; auto centers horizontally */
  border-radius: 12px;
}
```

## Three Ways to Apply CSS (and Which to Use)

1. **External stylesheet** (`<link rel="stylesheet" href="styles.css">`): Best—cached across pages and keeps concerns cleanly separated.
2. **Internal `<style>`**: Useful for single-file demos or critical above-the-fold CSS.
3. **Inline `style="..."`**: Hard to maintain and overrides stylesheets—avoid except for dynamic JS values (like `--progress: 70%`).

## Core Selectors

```css
p { color: #d4d4d8; }              /* Element selector */
.card { background: #18181b; }     /* Class selector (reusable) */
#hero { padding-block: 3rem; }     /* ID selector (unique) */
.card h2 { margin-top: 0; }        /* Descendant combinator */
.card > p { font-size: 0.95rem; }  /* Direct child combinator */
```

## Watch Out: Margin Collapse

Two vertical margins stacked between block siblings (`margin-bottom: 20px` above `margin-top: 30px`) **collapse** into the larger margin (`30px`, NOT `50px`). Flexbox and Grid items never collapse margins.

## Practice

1. Set `box-sizing: border-box` globally and build two side-by-side cards of `width: 240px` with `padding: 24px` and verify their rendered widths in DevTools.
2. Center a `.container` of `max-width: 720px` using `margin-inline: auto`.
3. Inspect the Box Model diagram in DevTools on any element and toggle its padding and margin live.
