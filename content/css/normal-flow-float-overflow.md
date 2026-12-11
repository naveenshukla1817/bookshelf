---
title: "11. Normal Flow, Float & Overflow"
order: 11
readTime: "9 min"
level: "Intermediate"
---

# Normal Flow, Float & Overflow

Why does wrapping text around an image with `float: left` often cause its parent card's background and border to collapse to zero height—and what modern one-line CSS fix solves it without messy clearfix hacks?

## The Mental Model: Gravity, Islands, and Container Boundaries

In **normal flow**, block boxes stack top-to-bottom and inline boxes flow left-to-right like words on a page. Floating an element pulls it out of vertical stacking so text wraps around it like water around a stone—unless the parent forgets to wrap its boundaries around the stone!

## Using `float` Where It Actually Shines

Don't use `float` for full-page columns (Grid and Flexbox won that war). Use `float` for its intended editorial job: wrapping prose around figures or pull quotes:

```css
.article-figure {
  float: left;
  width: 180px;
  margin: 0 1.25rem 0.75rem 0;
  shape-outside: margin-box; /* Let text wrap cleanly around rounded shapes */
}

.section-break {
  clear: both;               /* Drop below any left/right floats */
}

/* Modern clearfix: forces parent to contain floated children */
.article-card {
  display: flow-root;        /* Creates a self-contained Block Formatting Context */
}
```

## Controlling Box Boundaries With `overflow`

| Value | Behavior | Best Use Case |
| :--- | :--- | :--- |
| `visible` | Default—content spills outside box edges | Drop shadows, tooltips |
| `hidden` | Clips content & creates scroll container (breaks `sticky`) | Avatar cropping |
| `clip` | Clips content cleanly WITHOUT creating a scroll container | Preventing horizontal overflow safely |
| `auto` | Shows scrollbars only when content exceeds the box | Code blocks, wide tables |

```css
.code-panel {
  max-height: 280px;
  overflow: auto;
  overscroll-behavior: contain; /* Prevent page scroll when panel hits bottom */
}

.page-shell {
  overflow-x: clip; /* Safer than overflow-x: hidden around sticky headers */
}
```

## `display: none` vs. `visibility: hidden` vs. `opacity: 0`

- `display: none`: removes element from layout **and** accessibility tree (zero space taken).
- `visibility: hidden`: hides painting and blocks pointer/tab interaction, but **keeps its layout box space**.
- `opacity: 0`: visually transparent, yet **still clickable and focusable** unless paired with `pointer-events: none` or `visibility: hidden`.

## Watch Out: Collapsing Parents Around Floats

If a `.card` contains only floated children, its height shrinks to `0px` and borders disappear! Add `display: flow-root` on the parent instead of inserting empty `<div class="clear"></div>` markup.

## Practice

1. Float a rounded author avatar (`border-radius: 50%`, `shape-outside: circle()`) inside an article card and wrap the container with `display: flow-root`.
2. Build a fixed-height scrollable log box (`overflow: auto; overscroll-behavior: contain`) and verify the outer page doesn't jump when you reach the bottom.
3. Compare `display: none`, `visibility: hidden`, and `opacity: 0` on the middle box of a 3-box row to observe layout shifts.
