---
title: "05. Backgrounds, Borders & Shadows"
order: 5
readTime: "8 min"
level: "Beginner"
---

# Backgrounds, Borders & Shadows

How do modern dark-mode UIs create sleek glass panels, crisp hairline borders, and soft depth without looking muddy or cluttered?

## The Mental Model: Light Comes From Above

On dark backgrounds, heavy drop shadows disappear—instead, **subtle top-edge highlights and 1px borders** separate layers, while gradients give cards subtle studio lighting.

## Gradients & Image Backgrounds

```css
.book-spine {
  background: linear-gradient(180deg, #3b82f6 0%, #1e3a8a 100%);
}

.hero-banner {
  background-image:
    linear-gradient(to bottom, rgb(9 9 11 / 0.35), rgb(9 9 11 / 0.92)),
    url("/images/hero.jpg");
  background-size: cover;
  background-position: center;
}
```

Layering a dark `linear-gradient` directly *above* `url(...)` inside `background-image` guarantees white hero text stays readable over any photo!

## Borders, Outlines & Layered Shadows

```css
.panel {
  background: #18181b;
  border: 1px solid rgb(255 255 255 / 0.08);
  border-radius: 16px;
  /* Two-layer shadow: tight contact shadow + soft ambient glow */
  box-shadow:
    0 1px 2px rgb(0 0 0 / 0.4),
    0 16px 32px rgb(0 0 0 / 0.35);
}

.glass-bar {
  background: rgb(24 24 27 / 0.75);
  backdrop-filter: blur(12px);
}
```

Difference between `border` and `outline`: `border` takes up layout space (shifts elements if added on hover); `outline` does **not** shift layout and supports `outline-offset`.

## Watch Out: Blurry `border-radius` Mismatch

When nesting a rounded child inside a rounded card, `inner-radius` should equal `outer-radius - padding` (`16px - 8px = 8px`). Giving both `16px` creates awkward pinched gaps in the corners.

## Practice

1. Build a hero card with a photo background darkened by a gradient overlay so white text has strong contrast.
2. Create a sticky frosted-glass navbar using semi-transparent background + `backdrop-filter: blur(12px)`.
3. Apply a crisp `1px` border + dual-layer `box-shadow` to a card and compare `outline` vs `border` on hover.
