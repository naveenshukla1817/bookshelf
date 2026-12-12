---
title: "17. Theming & Dark Mode"
order: 17
readTime: "5 min"
level: "Intermediate"
---

# Theming & Dark Mode

Why do CSS custom properties unlock instant zero-reload themes that Sass variables never could—and how can modern `light-dark()` and `color-mix()` eliminate duplicate dark-mode overrides?

## The Mental Model: Live Semantic Tokens at Runtime

Unlike Sass variables that vanish during compilation, CSS **custom properties (`--token`)** live inside the browser's live DOM cascade. Flip a single `data-theme="dark"` attribute on `<html>`, and every component using semantic tokens (`--bg-surface`, `--text-primary`) repaints instantaneously.

```diagram
{
  "type": "flow",
  "title": "Custom Properties & Dark Mode Theme Token Pipeline",
  "caption": "Flipping data-theme overrides root custom properties at runtime, color-mix() derives hover/badge tints, and components repaint instantaneously.",
  "nodes": [
    { "label": ":root Tokens", "sub": "--bg, --accent", "tone": "default" },
    { "label": "[data-theme]", "sub": "dark / light flip", "tone": "amber" },
    { "label": "color-mix()", "sub": "derive tints", "tone": "accent" },
    { "label": "UI Repaint", "sub": "instant cascade", "tone": "emerald" }
  ],
  "edges": ["override", "compute", "apply"]
}
```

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

## Key Takeaways

- CSS custom properties (`--token`) participate in the live cascade, letting a single `data-theme` attribute repaint an entire app without page reload.
- Separate semantic roles (`--bg`, `--surface`, `--text`, `--accent`) from raw hex values so dark and light themes swap cleanly.
- `light-dark()` and `color-mix(in oklch, ...)` reduce duplicate theme overrides by deriving surface pairs and hover tints from base tokens, while `@property` enables animating custom values.
- Prevent Flash of Wrong Theme (FOWT) by reading `localStorage` / `prefers-color-scheme` in a tiny blocking `<script>` inside `<head>`.

## Related Chapters

- [Colors & Typography](/book/css/04-colors-typography)
- [Second Project: Dashboard & Component Library](/book/css/capstone-dashboard-ui)
- [Styling React Apps (React)](/book/react/18-styling-react-apps)

## Practice

1. Define semantic tokens (`--bg`, `--surface`, `--border`, `--text`, `--accent`) for both light and `[data-theme="dark"]` modes.
2. Derive `.btn:hover` and `.badge` tinted backgrounds from `--accent` using `color-mix(in oklch, ...)`.
3. Wire up a working theme toggle button that updates `data-theme` and saves the preference in `localStorage`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Define light defaults on `:root` and override all five semantic variables under `:root[data-theme="dark"]`:

```css
:root {
  color-scheme: light;
  --bg: #f8fafc;
  --surface: #ffffff;
  --border: #e2e8f0;
  --text: #0f172a;
  --accent: #2563eb;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: #09090b;
  --surface: #18181b;
  --border: #27272a;
  --text: #f4f4f5;
  --accent: #60a5fa;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Mix `--accent` with white or transparent in `oklch` space so hover states and badges adapt automatically across themes:

```css
.btn-primary { background: var(--accent); color: #fff; }
.btn-primary:hover { background: color-mix(in oklch, var(--accent) 85%, white); }

.badge {
  background: color-mix(in oklch, var(--accent) 16%, transparent);
  color: var(--accent);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Initialize `data-theme` in `<head>` to avoid flashing, then wire the button click listener to flip and persist the value:

```javascript
const root = document.documentElement;
const saved = localStorage.getItem("theme");
if (saved) root.dataset.theme = saved;

document.querySelector("#theme-toggle").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});
```

</details>
