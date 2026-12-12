---
title: "22. Animation Deep Dive"
order: 22
readTime: "5 min"
level: "Advanced"
---

# Animation Deep Dive

How can CSS animate a reading progress bar as you scroll down an article with zero JavaScript scroll listeners—and why couldn't `display: none` elements ever fade in smoothly until `@starting-style` arrived?

## The Mental Model: Timelines Beyond the Wall Clock

Classic `@keyframes` follow **wall-clock seconds** (`0.4s`). Modern CSS lets you bind keyframes to **sprite steps**, **scroll position**, and even **first-paint entry states** when elements appear in the DOM or open inside `<dialog>`.

## Keyframe Percentages, Direction & `steps()` Sprites

```css
@keyframes pulse-ring {
  0%   { transform: scale(0.95); opacity: 0.9; }
  50%  { transform: scale(1.12); opacity: 0.4; }
  100% { transform: scale(0.95); opacity: 0.9; }
}

.live-dot {
  animation: pulse-ring 1.6s ease-in-out infinite alternate;
  /* iteration-count: infinite | 3; direction: normal | reverse | alternate */
}

/* Frame-by-frame sprite sheet stepping (no blurry tweening!) */
@keyframes walk-cycle {
  to { background-position: -960px 0; }
}

.sprite {
  width: 120px;
  height: 120px;
  animation: walk-cycle 0.8s steps(8, end) infinite;
}
```

## Scroll-Driven Animations (`animation-timeline`)

Bind any `@keyframes` directly to the document's scroll progress on the GPU compositor thread—silky 60–120 FPS with zero JavaScript:

```css
@keyframes grow-bar {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

.reading-progress {
  position: fixed;
  inset: 0 0 auto 0;
  height: 3px;
  background: #3b82f6;
  transform-origin: left center;
  animation: grow-bar linear both;
  animation-timeline: scroll(root block);
}
```

## Entry Transitions (`@starting-style`) & View Transitions

When a `<dialog>` or popover switches from `display: none` to `display: block`, `@starting-style` defines its starting frame so CSS transitions actually run:

```css
dialog[open] {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 250ms ease, transform 250ms ease, display 250ms allow-discrete;
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(12px);
  }
}

/* Crossfade pages or DOM swaps automatically with View Transitions */
::view-transition-old(root) { animation: fade-out 200ms ease; }
::view-transition-new(root) { animation: fade-in 250ms ease; }
```

## Watch Out: Missing `allow-discrete` Breaks Exit Transitions

Animating `display: none` back out on dialog close snaps shut instantly unless you include `transition-behavior: allow-discrete` (or `display 250ms allow-discrete` inside the `transition` shorthand).

## Key Takeaways

- `steps(n, end)` advances sprite-sheet or stepped animations frame-by-frame without blurry intermediate interpolation.
- `animation-timeline: scroll(root block)` binds keyframes directly to scroll position on the compositor thread with zero JavaScript scroll listeners.
- `@starting-style` defines the initial frame for elements transitioning out of `display: none` (such as `<dialog>` or popovers).
- Pair `transition-behavior: allow-discrete` (or `display ... allow-discrete`) so closing transitions finish before `display: none` applies.

## Related Chapters

- [Transitions & Animation](/book/css/05-transitions-animation)
- [Visual Effects & 3D](/book/css/visual-effects-3d)
- [Transforms & Filters](/book/css/transforms-effects)

## Practice

1. Build a zero-JS top reading progress bar using `animation-timeline: scroll()` and `transform: scaleX(...)`.
2. Animate an 8-frame sprite sheet or stepped loader using `steps(8, end)` and toggle `animation-play-state: paused` on hover.
3. Add a smooth slide-and-fade entrance to a native `<dialog>` using `@starting-style` and `allow-discrete`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Pin a `3px` bar to the top of the viewport, anchor `transform-origin: left center`, and bind `scaleX(0 -> 1)` to `scroll(root block)`:

```css
@keyframes reading-bar {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

.progress-bar {
  position: fixed;
  inset: 0 0 auto 0;
  height: 3px;
  background: #3b82f6;
  transform-origin: left center;
  animation: reading-bar linear both;
  animation-timeline: scroll(root block);
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `steps(8, end)` so each frame jumps cleanly across an `8 * 120px = 960px` strip, and pause on hover:

```css
@keyframes walk-cycle {
  to { background-position: -960px 0; }
}

.sprite {
  width: 120px;
  height: 120px;
  animation: walk-cycle 0.8s steps(8, end) infinite;
}

.sprite:hover {
  animation-play-state: paused;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Include `display 250ms allow-discrete` and `overlay 250ms allow-discrete` on `dialog` / `dialog[open]`, and declare the pre-open frame inside `@starting-style`:

```css
dialog {
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 250ms ease, transform 250ms ease,
              display 250ms allow-discrete, overlay 250ms allow-discrete;
}

dialog[open] {
  opacity: 1;
  transform: translateY(0);
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(12px);
  }
}
```

</details>
