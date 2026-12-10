---
title: "12. Transitions & Animation"
order: 12
readTime: "9 min"
level: "Intermediate"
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

## Practice

1. Create a crisp `150ms` hover lift and active press-down effect on a primary CTA button.
2. Animate three cards fading upward with staggered `animation-delay` (`0ms`, `80ms`, `160ms`).
3. Toggle "Emulate CSS media feature `prefers-reduced-motion: reduce`" in DevTools to verify your motion guard works.
