---
title: "17. Theming & Dark Mode"
order: 17
readTime: "10 min"
level: "Intermediate"
---

# Theming & Dark Mode

Why do CSS custom properties unlock instant zero-reload themes that Sass variables never could—and how can modern `light-dark()` and `color-mix()` eliminate duplicate dark-mode overrides?

## The Mental Model: Live Semantic Tokens at Runtime

Unlike Sass variables that vanish during compilation, CSS **custom properties (`--token`)** live inside the browser's live DOM cascade. Flip a single `data-theme="dark"` attribute on `<html>`, and every component using semantic tokens (`--bg-surface`, `--text-primary`) repaints instantaneously.

## Layered Tokens & `data-theme` Switching

Separate **palette tokens** (raw colors) from **semantic tokens** (roles):

```css
:root {
  color-scheme: light dark;
  --bg: #ffffff;
  --surface: #f4f4f5;
  --text: #09090b;
  --accent: #2563eb;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: #09090b;
  --surface: #18181b;
  --text: #f4f4f5;
  --accent: #60a5fa;
}

body {
  background: var(--bg);
  color: var(--text);
}
```

Pair it with a tiny JavaScript toggle that persists user choice:

```javascript
const root = document.documentElement;
const toggleBtn = document.querySelector("#theme-toggle");

toggleBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});
```

## Native `light-dark()`, `color-mix()`, and `@property`

Modern CSS lets one declaration respond to `color-scheme` automatically, generate hover tints from one `--accent` variable, and type-check variables for animation:

```css
/* Automatically chooses first value in light mode, second in dark mode */
.card {
  background: light-dark(#f8fafc, #18181b);
  border: 1px solid color-mix(in oklch, var(--accent) 25%, transparent);
}

.btn-primary:hover {
  background: color-mix(in oklch, var(--accent) 85%, white);
}

/* Typed variable: makes CSS gradients smoothly animatable! */
@property --glow-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
```

## Watch Out: Flash of Wrong Theme (FOWT) on Load

If your theme script runs at the bottom of `<body>` or after React hydrates, dark-mode users see a blinding white flash! Put a tiny blocking inline `<script>` inside `<head>` to set `document.documentElement.dataset.theme` from `localStorage` or `matchMedia("(prefers-color-scheme: dark)")` before first paint.

## Practice

1. Define semantic tokens (`--bg`, `--surface`, `--border`, `--text`, `--accent`) for both light and `[data-theme="dark"]` modes.
2. Derive `.btn:hover` and `.badge` tinted backgrounds from `--accent` using `color-mix(in oklch, ...)`.
3. Wire up a working theme toggle button that updates `data-theme` and saves the preference in `localStorage`.
