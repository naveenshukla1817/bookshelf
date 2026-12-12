---
title: "18. Styling React Apps"
order: 18
readTime: "5 min"
level: "Advanced"
---

# Styling React Apps

Why does a `.card { padding: 24px }` rule in `Profile.css` mysteriously break your `Dashboard.css` layout—and how do CSS Modules, Tailwind, and design tokens keep styles scoped and accessible?

## The Mental Model: Component-Scoped Styles Over Global Cascades

Traditional CSS lives in a single global namespace: two files defining `.badge` silently collide depending on import order. Modern React apps solve this either by **scoping class names automatically** (**CSS Modules**) or by composing **single-purpose utility classes** (**Tailwind CSS**), backed by CSS custom properties (**design tokens**) for themes and motion preferences.

## CSS Modules: Zero-Collision Local Classes

Any file named `*.module.css` generates unique hashed class names at build time (e.g. `Button_primary__9xK2a`), guaranteeing two components can never overwrite each other's `.title` or `.primary`.

```css
/* Button.module.css */
.base {
  padding: 0.6rem 1.1rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: transform 150ms ease;
}
.primary { background: var(--accent, #0ea5e9); color: white; }
.ghost { background: transparent; border: 1px solid currentColor; }

/* Respect users who disable motion at the OS level */
@media (prefers-reduced-motion: reduce) {
  .base { transition: none; }
}
```

```jsx
import styles from "./Button.module.css";

export function Button({ variant = "primary", children, ...rest }) {
  return (
    <button className={`${styles.base} ${styles[variant]}`} {...rest}>
      {children}
    </button>
  );
}
```

## Tailwind CSS & Conditional Class Composition

With Tailwind CSS, avoid messy nested ternaries inside `className` by extracting a small class-joining helper (or using `clsx` / `cn`). **Never construct dynamic Tailwind class names via string interpolation** like ``bg-${color}-500``—Tailwind's compiler scans source files statically and will purge unreferenced strings!

```jsx
const STATUS_CLASSES = {
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  error: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

function StatusPill({ status, isSelected, children }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        STATUS_CLASSES[status],
        isSelected && "ring-2 ring-sky-400",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
```

| Approach | Scoping | Runtime Cost | Best For |
| :--- | :--- | :--- | :--- |
| Plain `.css` | Global (collisions!) | Zero | Base resets & CSS variables |
| CSS Modules (`*.module.css`) | Auto-hashed per file | Zero | Component libraries & complex CSS |
| Tailwind CSS | Utility classes | Zero (purged at build) | Rapid UI & design systems |

## Watch Out: Inline `style={{ ... }}` for Hover States & Dynamic Tailwind Strings

Inline `style` objects cannot express `:hover`, `:focus-visible`, or `@media` queries—and as noted above, ``text-${size}`` breaks Tailwind's static extractor. Always map props to **complete static class strings** and define CSS custom properties for truly dynamic values like coordinates or progress percentages (`style={{ "--progress": `${pct}%` }}`).

## Key Takeaways

- CSS Modules (`*.module.css`) eliminate global class collisions by generating unique scoped class names per file at build time.
- With Tailwind CSS, always map component variants to complete static class strings—never interpolate dynamic substrings like ``bg-${color}-500``.
- Respect user accessibility preferences with `@media (prefers-reduced-motion: reduce)` or Tailwind's `motion-reduce:` utilities.

## Related Chapters

- [JSX & Component Fundamentals](/book/react/02-jsx-components)
- [Flexbox Complete Guide](/book/css/flexbox-complete)
- [Theming & Dark Mode in CSS](/book/css/theming-dark-mode)

## Practice

1. Convert a global `Card.css` file into `Card.module.css` and toggle an `.active` class conditionally via `styles.active`.
2. Build a `<Badge variant="info" | "warn" | "danger" />` component in Tailwind using a static lookup object instead of string interpolation.
3. Add a `@media (prefers-reduced-motion: reduce)` rule (or Tailwind's `motion-reduce:transition-none`) to an animated drawer component.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Import `styles` from `Card.module.css` and combine `styles.card` with `styles.active` when `isActive` is true:

```jsx
import styles from "./Card.module.css";

function Card({ isActive, children }) {
  return (
    <div className={`${styles.card} ${isActive ? styles.active : ""}`}>
      {children}
    </div>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Store full Tailwind utility strings in a static `VARIANT_CLASSES` dictionary so the compiler preserves every class:

```jsx
const VARIANT_CLASSES = {
  info: "bg-sky-500/15 text-sky-300",
  warn: "bg-amber-500/15 text-amber-300",
  danger: "bg-rose-500/15 text-rose-300",
};

function Badge({ variant = "info", children }) {
  return <span className={`rounded px-2 py-0.5 text-xs ${VARIANT_CLASSES[variant]}`}>{children}</span>;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Add `motion-reduce:transition-none` in Tailwind (or `@media (prefers-reduced-motion: reduce) { .drawer { transition: none; } }` in CSS Modules) so users sensitive to motion experience instant state changes.

</details>
