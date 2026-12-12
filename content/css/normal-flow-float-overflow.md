---
title: "11. Normal Flow, Float & Overflow"
order: 11
readTime: "5 min"
level: "Intermediate"
---

# Normal Flow, Float & Overflow

Why does wrapping text around an image with `float: left` often cause its parent card's background and border to collapse to zero height—and what modern one-line CSS fix solves it without messy clearfix hacks?

## The Mental Model: Gravity, Islands, and Container Boundaries

In **normal flow**, block boxes stack top-to-bottom and inline boxes flow left-to-right like words on a page. Floating an element pulls it out of vertical stacking so text wraps around it like water around a stone—unless the parent forgets to wrap its boundaries around the stone!

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Normal Flow vs Float & Formatting Context",
  "caption": "Adding display: flow-root creates a self-contained Block Formatting Context (BFC) so the parent card wraps around floated islands instead of collapsing to zero height.",
  "items": [
    { "label": "flow-root Card", "sub": "new BFC boundary", "tone": "emerald" },
    { "label": "Normal Flow", "sub": "blocks stack down", "tone": "default" },
    { "label": "Float Island", "sub": "float: left box", "tone": "amber" },
    { "label": "Wrapped Text", "sub": "flows beside float", "tone": "accent" }
  ]
}
```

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

## Key Takeaways

- Reserve `float` for editorial text-wrapping around figures (`shape-outside` makes prose hug circles cleanly); use Flexbox and Grid for layout columns.
- `display: flow-root` creates a Block Formatting Context on a parent container, cleanly containing floated children without clearfix hacks.
- Use `overflow-x: clip` instead of `overflow-x: hidden` to prevent sideways scrolling without breaking `position: sticky` descendants.
- `display: none` removes an element from layout and accessibility, `visibility: hidden` keeps its box space, and `opacity: 0` remains interactive unless disabled.

## Related Chapters

- [Display & Positioning](/book/css/display-position)
- [CSS Foundations](/book/css/01-foundations)
- [Flexbox & Grid](/book/css/02-layout)

## Practice

1. Float a rounded author avatar (`border-radius: 50%`, `shape-outside: circle()`) inside an article card and wrap the container with `display: flow-root`.
2. Build a fixed-height scrollable log box (`overflow: auto; overscroll-behavior: contain`) and verify the outer page doesn't jump when you reach the bottom.
3. Compare `display: none`, `visibility: hidden`, and `opacity: 0` on the middle box of a 3-box row to observe layout shifts.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`display: flow-root` guarantees the card's border and background enclose the floated avatar even if the bio text is only one line tall:

```css
.author-card {
  display: flow-root;
  padding: 1.25rem;
  border: 1px solid #27272a;
  border-radius: 14px;
}

.author-avatar {
  float: left;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  shape-outside: circle(50%);
  margin: 0 1rem 0.5rem 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`overscroll-behavior: contain` traps scroll chaining inside `.log-panel` so reaching the bottom of the logs does not unexpectedly scroll the main document:

```css
.log-panel {
  max-height: 240px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid #27272a;
  padding: 1rem;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In a 3-box horizontal row:
- `display: none` collapses the middle box completely, pulling Box 3 left into Box 2's spot.
- `visibility: hidden` leaves an empty Box 2 gap in the middle and ignores clicks/focus.
- `opacity: 0` also leaves an empty gap, **but** buttons inside Box 2 are still clickable and keyboard-focusable unless you also add `pointer-events: none` or `visibility: hidden`.

</details>
