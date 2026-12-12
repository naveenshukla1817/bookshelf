---
title: "21. Transitions & Animation"
order: 21
readTime: "4 min"
level: "Advanced"
---

# Transitions & Animation

Why does adding `transition: all 0.3s` often cause weird accidental animations on page load—and why should every animated website respect one specific user OS setting?

## The Mental Model: State-to-State Smoothness vs. Timeline Choreography

- **Transitions** smoothly interpolate between two states (default → `:hover` or `.open`).
- **`@keyframes` Animations** run multi-step timelines automatically, loop infinitely, or stagger entrance effects.

## Explicit, Snappy Transitions

```css
.button {
  background: #2563eb;
  transform: translateY(0);
  /* Animate ONLY specific compositor/paint properties */
  transition: background-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.button:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
}
```

Keep UI micro-interactions brisk (`120ms–220ms`). Slow `600ms` button hovers make an app feel laggy!

## Keyframe Animations & `animation-fill-mode`

```css
@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-enter {
  animation: fade-up 0.45s ease-out both;  /* `both` keeps final state! */
}
```

## Respecting `prefers-reduced-motion`

Some users experience motion sickness from parallax or zooming UI. Always disable non-essential motion for them:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Watch Out: Animating `width`, `height`, or `top`

Animating layout properties triggers costly browser **reflow** every single frame, dropping frame rates on mobile. Stick to `transform` (`translate`, `scale`, `rotate`) and `opacity`.

## Key Takeaways

- Use `transition` for two-state interactions (`:hover`, `.open`) and `@keyframes` for multi-step or looping timelines.
- Always list explicit properties (`transition: transform 180ms ease, background-color 180ms ease`) instead of `transition: all` to avoid unintended load-time animations.
- Restrict animations to compositor-friendly properties (`transform` and `opacity`) to maintain smooth 60–120 FPS motion.
- Wrap motion rules or add a global `@media (prefers-reduced-motion: reduce)` guard to respect user accessibility preferences.

## Related Chapters

- [Animation Deep Dive](/book/css/animation-deep-dive)
- [Transforms & Filters](/book/css/transforms-effects)
- [Visual Effects & 3D](/book/css/visual-effects-3d)

## Practice

1. Create a crisp `150ms` hover lift and active press-down effect on a primary CTA button.
2. Animate three cards fading upward with staggered `animation-delay` (`0ms`, `80ms`, `160ms`).
3. Toggle "Emulate CSS media feature `prefers-reduced-motion: reduce`" in DevTools to verify your motion guard works.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Animate only `transform` and `background-color` so hover lift and active press feel instantaneous without triggering layout recalculation:

```css
.cta-btn {
  background-color: #2563eb;
  transition: transform 150ms ease, background-color 150ms ease;
}

.cta-btn:hover {
  background-color: #1d4ed8;
  transform: translateY(-2px);
}

.cta-btn:active {
  transform: translateY(1px) scale(0.98);
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `animation-fill-mode: both` so cards start at `opacity: 0` while waiting for their staggered delay and stay visible at `opacity: 1` after finishing:

```css
@keyframes fade-up {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

.card { animation: fade-up 360ms ease-out both; }
.card:nth-child(1) { animation-delay: 0ms; }
.card:nth-child(2) { animation-delay: 80ms; }
.card:nth-child(3) { animation-delay: 160ms; }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Open DevTools → Command Menu (`Ctrl+Shift+P` / `Cmd+Shift+P`) → run **Show Rendering** → set **Emulate CSS media feature `prefers-reduced-motion`** to `reduce`. With the `@media (prefers-reduced-motion: reduce)` rule active, reloading the page snaps `.card` immediately to its final resting state without sliding.

</details>
