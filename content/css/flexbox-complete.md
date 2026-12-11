---
title: "13. Flexbox Complete"
order: 13
readTime: "10 min"
level: "Intermediate"
---

# Flexbox Complete

Why does `justify-content` suddenly control *vertical* alignment when you switch to `flex-direction: column`—and how do `flex-grow`, `flex-shrink`, and `flex-basis` negotiate space when items compete?

## The Mental Model: Main Axis vs. Cross Axis

Flexbox isn't "left-right" vs. "up-down." It operates on a **Main Axis** (`flex-direction: row` or `column`) and a perpendicular **Cross Axis**. `justify-content` *always* aligns along the Main Axis; `align-items` *always* aligns along the Cross Axis!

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

## Practice

1. Build a responsive tag cloud with `flex-wrap: wrap`, `gap: 0.5rem`, and `align-content: flex-start`.
2. Create a comment row with a fixed `48px` avatar (`flex: 0 0 48px`), fluid text body (`flex: 1; min-width: 0`), and centered timestamp (`align-self: center`).
3. Build a navbar with brand left, two links next to it, and Sign In button pushed right via `margin-left: auto`.
