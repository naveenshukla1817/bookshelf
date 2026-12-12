---
title: "02. CSS Foundations"
order: 2
readTime: "4 min"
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

## Key Takeaways

- Every element renders as four concentric Box Model layers: **Content → Padding → Border → Margin**.
- Applying `box-sizing: border-box` globally ensures `width` and `height` include padding and borders, preventing unexpected layout overflow.
- External `<link rel="stylesheet">` files are the standard architecture for caching and maintainability; reserve inline `style` for dynamic runtime values.
- Vertical margins between adjacent block siblings collapse to the larger value, whereas Flex and Grid containers disable margin collapse.

## Related Chapters

- [Syntax, Shorthands & Inheritance](/book/css/00-syntax-shorthands-inheritance)
- [Units & Sizing](/book/css/units-sizing)
- [Normal Flow, Float & Overflow](/book/css/normal-flow-float-overflow)

## Practice

1. Set `box-sizing: border-box` globally and build two side-by-side cards of `width: 240px` with `padding: 24px` and verify their rendered widths in DevTools.
2. Center a `.container` of `max-width: 720px` using `margin-inline: auto`.
3. Inspect the Box Model diagram in DevTools on any element and toggle its padding and margin live.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

With `box-sizing: border-box`, the `24px` left/right padding is carved out *inside* the `240px` width instead of expanding the card to `288px`:

```css
*, *::before, *::after {
  box-sizing: border-box;
}

.row {
  display: flex;
  gap: 1rem;
}

.card {
  width: 240px;
  padding: 24px;
  border: 1px solid #27272a;
}
```

In DevTools, the total outer box width measures exactly `240px`, with `190px` left for content (`240 - 48 - 2`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`margin-inline: auto` distributes remaining horizontal space equally on the inline-start and inline-end sides while keeping the box fluid on narrower viewports:

```css
.container {
  width: 100%;
  max-width: 720px;
  margin-inline: auto;
  padding-inline: 1rem;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In Chrome/Firefox DevTools, select an element in the **Elements** panel and open the **Computed** (or **Layout**) tab to see the interactive Box Model diagram. Hovering or double-clicking the **padding** ring highlights inner background space; editing **margin** pushes adjacent siblings outward without altering the element's own border box.

</details>
