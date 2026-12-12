---
title: "27. Second Project: Dashboard & Component Library"
order: 27
readTime: "7 min"
level: "Advanced"
---

# Second Project: Dashboard & Component Library

How do design systems like Linear or Stripe combine CSS `@layer`, semantic tokens, Grid page shells, and Container Queries so a single stylesheet powers both a complex dashboard and drop-in reusable UI components?

## The Mental Model: Shell + Tokens + Self-Aware Components

A production UI pairs two cleanly separated layers: an **app shell** (sticky topbar, collapsible sidebar, scrollable workspace via Grid) and **self-contained components** (buttons, KPI cards, status badges) that read only semantic `--tokens` and adapt via `@container`.

## Complete Layered Dashboard & Component Stylesheet

```css
@layer reset, tokens, shell, components, utilities;

@layer reset {
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, sans-serif; }
}

@layer tokens {
  :root {
    --bg: #09090b;
    --surface: #18181b;
    --border: #27272a;
    --text: #f4f4f5;
    --muted: #a1a1aa;
    --accent: #3b82f6;
    --success: #22c55e;
  }

  :root[data-theme="light"] {
    --bg: #f8fafc;
    --surface: #ffffff;
    --border: #e2e8f0;
    --text: #0f172a;
    --muted: #64748b;
  }
}

@layer shell {
  .dashboard {
    min-height: 100dvh;
    display: grid;
    grid-template-rows: auto 1fr;
    background: var(--bg);
    color: var(--text);
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.85rem 1.5rem;
    background: color-mix(in oklch, var(--surface) 85%, transparent);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
  }

  .workspace {
    display: grid;
    gap: 1.5rem;
    padding: 1.5rem;
  }

  @media (min-width: 900px) {
    .workspace {
      grid-template-columns: 240px minmax(0, 1fr);
      align-items: start;
    }
    .sidebar {
      position: sticky;
      top: 4.5rem;
    }
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }
}

@layer components {
  .card-slot { container-type: inline-size; }

  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  @container (min-width: 320px) {
    .kpi-card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1rem;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: transform 140ms ease, background-color 140ms ease;
  }

  .btn--primary {
    background: var(--accent);
    border-color: transparent;
    color: #ffffff;
  }

  .btn:hover { transform: translateY(-1px); }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    background: color-mix(in oklch, var(--success) 18%, transparent);
    color: var(--success);
  }
}
```

## Watch Out: Unlayered Reset Rules Overriding Component Layers

In CSS `@layer`, **any unlayered rule beats every layered rule**, regardless of specificity! Keep your reset, tokens, and components strictly inside named `@layer` blocks so overrides stay deterministic.

## Key Takeaways

- Declaring `@layer reset, tokens, shell, components, utilities;` up front guarantees deterministic cascade priority across the entire design system.
- Separating the Grid/sticky **app shell** from self-contained **components** lets widgets drop into any slot and adapt via `@container`.
- Using `color-mix(in oklch, ...)` derives frosted headers and tinted badge surfaces directly from semantic tokens without duplicating color values.
- Never leave reset rules unlayered alongside `@layer` blocks, because unlayered CSS automatically outranks every named layer.

## Related Chapters

- [Theming & Dark Mode](/book/css/theming-dark-mode)
- [Modern CSS](/book/css/modern-css)
- [Final Project: Responsive Page](/book/css/final-project)

## Practice

1. Assemble the HTML markup (`header.topbar`, `aside.sidebar`, `main`, and 4 `.card-slot > .kpi-card` widgets) and connect this stylesheet.
2. Add a `[data-theme="light"]` toggle button in `.topbar` using `.btn` and verify every surface, border, and frosted header updates cleanly.
3. Resize a single `.card-slot` width above and below `320px` to watch `.kpi-card` morph automatically via `@container`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Pair the semantic dashboard structure with `.card-slot` wrappers so each `.kpi-card` queries its own container width:

```html
<div class="dashboard">
  <header class="topbar">
    <strong>Analytics</strong>
    <button id="theme-toggle" class="btn">Toggle Theme</button>
  </header>
  <div class="workspace">
    <aside class="sidebar">Nav links</aside>
    <main class="kpi-grid">
      <div class="card-slot"><article class="kpi-card"><div>MRR</div><span class="badge">+14%</span></article></div>
      <div class="card-slot"><article class="kpi-card"><div>Users</div><span class="badge">+8%</span></article></div>
      <div class="card-slot"><article class="kpi-card"><div>Uptime</div><span class="badge">99.9%</span></article></div>
      <div class="card-slot"><article class="kpi-card"><div>Latency</div><span class="badge">42ms</span></article></div>
    </main>
  </div>
</div>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Toggle `data-theme="light"` on `document.documentElement`; because `.topbar` uses `color-mix(in oklch, var(--surface) 85%, transparent)`, even the translucent frosted bar updates automatically:

```javascript
document.querySelector("#theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
});
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In DevTools, temporarily give one `.card-slot` `max-width: 280px` while leaving its sibling slots wider than `320px`. The narrow slot renders `.kpi-card` stacked (`flex-direction: column`), while wider slots switch horizontally (`flex-direction: row`) simultaneously at the exact same viewport size.

</details>
