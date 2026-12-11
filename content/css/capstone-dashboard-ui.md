---
title: "27. Second Project: Dashboard & Component Library"
order: 27
readTime: "12 min"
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

## Practice

1. Assemble the HTML markup (`header.topbar`, `aside.sidebar`, `main`, and 4 `.card-slot > .kpi-card` widgets) and connect this stylesheet.
2. Add a `[data-theme="light"]` toggle button in `.topbar` using `.btn` and verify every surface, border, and frosted header updates cleanly.
3. Resize a single `.card-slot` width above and below `320px` to watch `.kpi-card` morph automatically via `@container`.
