---
title: "26. Final Project: Responsive Page"
order: 26
readTime: "6 min"
level: "Advanced"
---

# Final Project: Responsive Page

Can you turn the bare HTML portfolio from the previous book into a crisp, responsive, accessible dark-mode site using modern CSS tokens, Grid, Flexbox, and smooth micro-interactions?

## The Mental Model: Layer Styles From Broadest to Most Specific

Clean CSS follows a predictable rhythm: **Reset & Tokens → Typography → Layout Shells → Components → Utilities & Motion**.

## Complete Responsive Stylesheet (`styles.css`)

```css
@layer reset, tokens, layout, components;

@layer reset {
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }
  img { display: block; max-width: 100%; height: auto; }
}

@layer tokens {
  :root {
    color-scheme: dark;
    --bg: #09090b;
    --surface: #18181b;
    --border: #27272a;
    --text: #f4f4f5;
    --muted: #a1a1aa;
    --accent: #3b82f6;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: system-ui, -apple-system, sans-serif;
    line-height: 1.7;
  }
}

@layer layout {
  header, main, footer {
    width: min(100% - 2rem, 960px);
    margin-inline: auto;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding-block: 1.25rem;
    border-bottom: 1px solid var(--border);
  }

  nav { display: flex; gap: 1.25rem; }

  #work {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1.25rem;
  }
}

@layer components {
  .skip-link {
    position: absolute;
    left: -9999px;
  }
  .skip-link:focus {
    position: fixed;
    top: 1rem;
    left: 1rem;
    background: var(--accent);
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    z-index: 50;
  }

  article {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 1.25rem;
    transition: transform 150ms ease, border-color 150ms ease;
  }

  article:hover {
    transform: translateY(-3px);
    border-color: var(--accent);
  }

  input, textarea, button {
    font: inherit;
    width: 100%;
    padding: 0.7rem 0.9rem;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
  }

  button[type="submit"] {
    background: var(--accent);
    border: none;
    font-weight: 700;
    cursor: pointer;
  }

  :focus-visible {
    outline: 2px solid #93c5fd;
    outline-offset: 2px;
  }
}
```

## Watch Out: Horizontal Overflow on Small Phones

Always inspect at `320px` width in DevTools! A single unbreakable long word, wide code snippet, or missing `min-width: 0` inside Grid causes sideways scrolling across the whole page.

## Key Takeaways

- Organizing a stylesheet into `@layer reset, tokens, layout, components` scales cleanly from a single portfolio page to full apps.
- `width: min(100% - 2rem, 960px)` + `margin-inline: auto` creates a centered fluid container with automatic mobile side gutters in two lines.
- Combining `repeat(auto-fit, minmax(260px, 1fr))` with semantic cards builds a responsive project showcase without extra breakpoints.
- Accessible polish—a keyboard-reveal `.skip-link`, `font: inherit` on form fields, and high-contrast `:focus-visible` outlines—is essential before shipping.

## Related Chapters

- [Second Project: Dashboard & Component Library](/book/css/capstone-dashboard-ui)
- [Semantic Layout (HTML)](/book/html/05-semantic-layout)
- [Accessibility (HTML)](/book/html/10-accessibility)

## Practice

1. Link this stylesheet to your HTML5 Final Project `index.html` and verify both `375px` mobile and `1280px` desktop widths.
2. Add a `@media (prefers-color-scheme: light)` block under `@layer tokens` to support automatic light mode.
3. Navigate the entire page with `Tab` to verify the skip link appears on focus and every interactive control shows a clear `:focus-visible` ring.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Add `<link rel="stylesheet" href="styles.css" />` inside `<head>` right after `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`. In DevTools Device Toolbar, test `375px` (cards stack in 1 column with `1rem` side gutters from `min(100% - 2rem, 960px)`) and `1280px` (3 cards sit cleanly across `960px`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Override the semantic tokens inside `@layer tokens` when the visitor's OS prefers light mode:

```css
@media (prefers-color-scheme: light) {
  :root {
    color-scheme: light;
    --bg: #f8fafc;
    --surface: #ffffff;
    --border: #e2e8f0;
    --text: #0f172a;
    --muted: #475569;
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Click the address bar or press `Tab` from the top of the page. The first `Tab` focuses `.skip-link`, moving it from `left: -9999px` to `position: fixed; top: 1rem; left: 1rem;`. Subsequent `Tab` presses cycle through `<nav>` links, project cards, inputs, and the submit button, each displaying the `2px solid #93c5fd` `:focus-visible` ring.

</details>
