---
title: "05. Units & Sizing"
order: 5
readTime: "3 min"
level: "Beginner"
---

# Units & Sizing

If you set every font size and box width in hardcoded `px`, why does a user who increased their browser's default font size for readability still see tiny text on your site?

## The Mental Model: Fixed Bricks vs. Proportional Scaling

- **`px`** is fixed—great for hairlines (`1px solid`) and radii (`8px`).
- **`rem`** scales relative to the root `<html>` font size (usually `16px`, so `1.5rem = 24px`). If a user sets browser zoom/text size to `20px`, your entire `rem` layout scales gracefully with them!
- **`em`** scales relative to the **current element's** font size—ideal for button padding that scales with button text size.

## Viewport, Percentage & Intrinsic Units

```css
.hero {
  min-height: 100svh;          /* avoids mobile address-bar jump! */
  width: min(92%, 1100px);     /* responsive container in ONE line */
  margin-inline: auto;
}

.article-body {
  max-width: 65ch;             /* 65 characters per line = optimal reading comfort */
}

h1 {
  /* Scales smoothly between 1.75rem (mobile) and 3.25rem (desktop) */
  font-size: clamp(1.75rem, 4vw + 0.5rem, 3.25rem);
}
```

| Unit | Relative To | Best Used For |
| :--- | :--- | :--- |
| `rem` | Root `<html>` font size | Typography, layout spacing, gaps |
| `em` | Element's own font size | Padding inside buttons/badges |
| `ch` | Width of `"0"` character | Comfortable paragraph line length (`60ch–70ch`) |
| `svh` / `dvh` | Small / Dynamic viewport height | Full-screen mobile sections without toolbar overlap |
| `%` | Parent container | Fluid grid/flex widths |

## Watch Out: `100vh` Cutoff on Mobile Browsers

On iOS and Android browsers, `100vh` ignores the collapsible bottom/top browser bars, slicing off buttons at the bottom. Use `100svh` (smallest safe viewport) or `100dvh` instead! Also, inside `clamp(min, preferred, max)`, always include a `rem` term (`4vw + 0.5rem`) so browser zoom still works.

## Key Takeaways

- Use `rem` for typography and global spacing so user browser font preferences scale the whole layout; reserve `em` for component-local padding that scales with button font size.
- `min(92%, 1100px)` creates responsive centered containers in a single declaration without extra media queries.
- `max-width: 65ch` caps reading columns at an optimal ~65 characters per line.
- Prefer `100svh` or `100dvh` over `100vh` on mobile, and include a `rem` term inside `clamp()` so text remains zoom-accessible.

## Related Chapters

- [CSS Foundations](/book/css/01-foundations)
- [Colors & Typography](/book/css/04-colors-typography)
- [Responsive Design](/book/css/03-responsive-design)

## Practice

1. Replace a fixed `width: 960px` container and media query with `width: min(100% - 2rem, 960px)`.
2. Cap an article column at `65ch` and compare readability against a full-width paragraph.
3. Build a button whose padding uses `0.6em 1.2em` so changing `font-size` scales the button proportionally.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`min(100% - 2rem, 960px)` leaves `1rem` horizontal breathing room on narrow phones and caps at `960px` on desktop:

```css
.container {
  width: min(100% - 2rem, 960px);
  margin-inline: auto;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Setting `max-width: 65ch` keeps line lengths in the comfortable 55–75 character zone so eyes don't lose their place jumping back to the left edge:

```css
.prose p {
  max-width: 65ch;
  line-height: 1.7;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Because `em` references the button's *own* `font-size`, changing `.btn--lg { font-size: 1.25rem; }` automatically enlarges both horizontal and vertical padding proportionally:

```css
.btn {
  font-size: 1rem;
  padding: 0.6em 1.2em;
  border-radius: 0.5em;
}

.btn--lg { font-size: 1.25rem; }
```

</details>
