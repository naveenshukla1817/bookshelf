---
title: "13. Flexbox Complete"
order: 13
readTime: "5 min"
level: "Intermediate"
---

# Flexbox Complete

Why does `justify-content` suddenly control *vertical* alignment when you switch to `flex-direction: column`—and how do `flex-grow`, `flex-shrink`, and `flex-basis` negotiate space when items compete?

## The Mental Model: Main Axis vs. Cross Axis

Flexbox isn't "left-right" vs. "up-down." It operates on a **Main Axis** (`flex-direction: row` or `column`) and a perpendicular **Cross Axis**. `justify-content` *always* aligns along the Main Axis; `align-items` *always* aligns along the Cross Axis!

```diagram
{
  "type": "flow",
  "title": "Flexbox Main Axis & Alignment Flow",
  "caption": "flex-direction sets the Main Axis; justify-content distributes along that axis while align-items aligns perpendicular to it.",
  "nodes": [
    { "label": "Flex Container", "sub": "display: flex", "tone": "accent" },
    { "label": "Main Axis", "sub": "row | column", "tone": "amber" },
    { "label": "justify-content", "sub": "main-axis space", "tone": "emerald" },
    { "label": "align-items", "sub": "cross-axis align", "tone": "default" }
  ],
  "edges": ["axis", "space", "cross"]
}
```

## Flex Container Properties (The Parent)

```css
.toolbar {
  display: flex;
  flex-direction: row;         /* row | row-reverse | column | column-reverse */
  flex-wrap: wrap;             /* nowrap | wrap | wrap-reverse */
  justify-content: space-between; /* Main axis: flex-start | center | space-around | space-evenly */
  align-items: center;         /* Cross axis (single line): stretch | flex-start | baseline */
  align-content: flex-start;   /* Cross axis spacing BETWEEN wrapped rows */
  gap: 0.75rem 1.25rem;        /* row-gap column-gap */
}
```

## Flex Item Properties (The Children)

| Property | Default | What It Controls |
| :--- | :--- | :--- |
| `flex-grow` | `0` | Share of leftover positive space this item claims |
| `flex-shrink` | `1` | How aggressively it shrinks when container overflows (`0` = never shrink) |
| `flex-basis` | `auto` | Ideal starting size along Main Axis before grow/shrink |
| `align-self` | `auto` | Overrides parent `align-items` for one specific item |

```css
/* Holy Grail / Media Object pattern */
.media-row {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.media-avatar {
  flex: 0 0 56px;     /* grow: 0, shrink: 0, basis: 56px -> rigid icon/avatar! */
}

.media-body {
  flex: 1 1 0%;       /* takes all remaining width equally */
  min-width: 0;       /* lets long text wrap/truncate safely */
}

.media-badge {
  align-self: center; /* vertically center only the trailing badge */
}
```

## Classic Flexbox UI Patterns

```css
/* Split Navbar: push actions right using auto margin */
.nav { display: flex; align-items: center; gap: 1rem; }
.nav-cta { margin-left: auto; }

/* Input + Button combo */
.search-bar { display: flex; }
.search-bar input { flex: 1; min-width: 0; }
.search-bar button { flex-shrink: 0; }
```

## Watch Out: Icons Squishing Inside Tight Flex Rows

Because `flex-shrink` defaults to `1`, a fixed-size SVG icon next to a long heading gets squished into a thin oval! Add `flex-shrink: 0` on icons, avatars, and action buttons inside flex rows.

## Key Takeaways

- `justify-content` aligns along the **Main Axis** (`flex-direction`), while `align-items` aligns along the perpendicular **Cross Axis**.
- `flex: grow shrink basis` controls negotiation: `flex: 0 0 56px` locks an avatar, while `flex: 1 1 0%` shares leftover space equally.
- `margin-left: auto` on a flex child absorbs all remaining space on the main axis, cleanly splitting navbars without wrapper `<div>`s.
- Always pair `flex-shrink: 0` on fixed icons/buttons and `min-width: 0` on fluid text siblings so text truncates cleanly without squishing icons.

## Related Chapters

- [Flexbox & Grid](/book/css/02-layout)
- [Flexbox & Grid in Depth](/book/css/flex-grid-depth)
- [Grid Complete](/book/css/grid-complete)

## Practice

1. Build a responsive tag cloud with `flex-wrap: wrap`, `gap: 0.5rem`, and `align-content: flex-start`.
2. Create a comment row with a fixed `48px` avatar (`flex: 0 0 48px`), fluid text body (`flex: 1; min-width: 0`), and centered timestamp (`align-self: center`).
3. Build a navbar with brand left, two links next to it, and Sign In button pushed right via `margin-left: auto`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Set `flex-wrap: wrap` and `align-content: flex-start` so wrapped tag rows pack cleanly at the top instead of stretching vertically across the container:

```css
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 0.5rem;
}

.tag { padding: 0.25rem 0.7rem; border-radius: 999px; background: #27272a; }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Lock the avatar width with `flex: 0 0 48px`, allow the text column to grow and shrink safely with `min-width: 0`, and override vertical alignment on the timestamp alone:

```css
.comment-row { display: flex; align-items: flex-start; gap: 0.75rem; }
.comment-avatar { flex: 0 0 48px; height: 48px; border-radius: 50%; }
.comment-body { flex: 1 1 0%; min-width: 0; }
.comment-time { flex-shrink: 0; align-self: center; font-size: 0.8rem; }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

A single `margin-left: auto` on `.nav-signin` consumes all free space between the second link and the button:

```css
.navbar { display: flex; align-items: center; gap: 1.25rem; }
.nav-signin { margin-left: auto; }
```

</details>
