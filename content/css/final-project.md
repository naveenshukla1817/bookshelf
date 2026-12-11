---
title: "26. Final Project: Responsive Page"
order: 26
readTime: "12 min"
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

## Practice

1. Link this stylesheet to your HTML5 Final Project `index.html` and verify both `375px` mobile and `1280px` desktop widths.
2. Add a `@media (prefers-color-scheme: light)` block under `@layer tokens` to support automatic light mode.
3. Navigate the entire page with `Tab` to verify the skip link appears on focus and every interactive control shows a clear `:focus-visible` ring.
