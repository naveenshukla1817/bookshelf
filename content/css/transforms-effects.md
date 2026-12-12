---
title: "19. Transforms & Filters"
order: 19
readTime: "3 min"
level: "Intermediate"
---

# Transforms & Filters

Why does moving a card `10px` right with `transform: translateX(10px)` stay silky-smooth at 60 FPS while changing `left: 10px` or `margin-left: 10px` makes mobile animations stutter?

## The Mental Model: GPU-Accelerated Visual Layering

`transform` and `filter` operate on the browser's **GPU compositor layer** without forcing the browser to recalculate surrounding elements' layout! That means smooth motion and zero layout shift for neighbors.

## 2D & 3D Transforms

```css
.book-card {
  transition: transform 0.2s ease, filter 0.2s ease;
}

.book-card:hover {
  /* Multiple transforms read left-to-right in a single declaration */
  transform: translateY(-6px) scale(1.02);
}

.leaning-book {
  transform-origin: bottom left;
  transform: rotate(-9deg);
}
```

Remember: `transform` **chains** must stay in one property—writing `transform: scale(1.1)` in a second rule overwrites `rotate(-9deg)` instead of combining with it!

## Visual Filters & Backdrop Effects

```css
.avatar-locked {
  filter: grayscale(100%) brightness(0.7);
}

.sticky-header {
  background: rgb(9 9 11 / 0.78);
  backdrop-filter: blur(12px) saturate(140%);
}
```

## Watch Out: `transform` Creates a New Containing Block

Adding *any* `transform` (even `transform: translateZ(0)`) to a parent element traps `position: fixed` descendants inside that parent instead of the browser viewport!

## Key Takeaways

- `transform` and `filter` run on the GPU compositor layer, enabling smooth 60 FPS motion without shifting neighboring layout elements.
- Combine multiple transform functions (`translateY(-6px) scale(1.02)`) inside a single `transform` declaration so later rules don't overwrite earlier ones.
- `backdrop-filter: blur(...)` blurs content *behind* a translucent element, while `filter` blurs or tints the element itself.
- Remember that any non-`none` `transform` on an ancestor creates a new containing block that traps `position: fixed` descendants.

## Related Chapters

- [Transitions & Animation](/book/css/05-transitions-animation)
- [Visual Effects & 3D](/book/css/visual-effects-3d)
- [Display & Positioning](/book/css/display-position)

## Practice

1. Make a book spine tilt `-9deg` around `transform-origin: bottom left` and lift up on hover.
2. Build a frosted-glass modal backdrop using `backdrop-filter: blur(8px)`.
3. Grayscale an inactive card with `filter: grayscale(1)` and restore full color smoothly on `:hover`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Anchor the rotation pivot at `bottom left` and preserve the tilt inside the hover chain if needed, or lift straight upward:

```css
.book-spine {
  transform-origin: bottom left;
  transform: rotate(-9deg);
  transition: transform 200ms ease;
}

.book-spine:hover {
  transform: rotate(-9deg) translateY(-8px);
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Pair a semi-transparent background with `backdrop-filter: blur(8px)` so underlying page content softens behind the modal:

```css
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(9 9 11 / 0.6);
  backdrop-filter: blur(8px);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Transition `filter` back to `grayscale(0)` on hover:

```css
.archive-card {
  filter: grayscale(1) brightness(0.8);
  transition: filter 220ms ease;
}

.archive-card:hover {
  filter: grayscale(0) brightness(1);
}
```

</details>
