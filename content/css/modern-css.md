---
title: "24. Modern CSS"
order: 24
readTime: "4 min"
level: "Advanced"
---

# Modern CSS

Why do modern stylesheets increasingly skip Sass and JavaScript resize listeners—using native CSS `@layer`, `@container`, `:has()`, and nesting instead?

## The Mental Model: Components Adapt to Their Own Box, Not the Screen

Media queries ask *"How wide is the whole browser window?"* **Container queries** ask *"How wide is the card's own slot?"*—so the exact same component adapts automatically whether dropped into a sidebar or a hero banner.

## Container Queries (`@container`)

```css
.card-slot {
  container-type: inline-size;
  container-name: book-slot;
}

.book-preview {
  display: grid;
  gap: 1rem;
}

@container book-slot (min-width: 420px) {
  .book-preview {
    grid-template-columns: 140px 1fr;
    align-items: center;
  }
}
```

## Parent Selection With `:has()`, `:where()`, and Native Nesting

```css
/* Zero-specificity defaults via :where() */
:where(h1, h2, h3) { margin-block: 0 0.5rem; }

/* Style a form or card based on what is INSIDE it! */
.field:has(:user-invalid) {
  border-color: #ef4444;
}

.card {
  padding: 1.25rem;
  border-radius: 14px;

  & h3 { font-weight: 700; }
  &:has(img) { padding-top: 0.75rem; }
}
```

## Cascade Layers (`@layer`)

```css
@layer reset, base, components, utilities;

@layer base {
  button { padding: 0.5rem 1rem; }
}

@layer utilities {
  .p-0 { padding: 0; }  /* wins over @layer base cleanly! */
}
```

## Watch Out: Putting `container-type: inline-size` Without Understanding Shrink-Wrapping

Setting `container-type: inline-size` turns on size containment, meaning an element no longer sizes to its children's intrinsic width—always ensure the container gets its width from a grid track, flex item, or `width: 100%`.

## Key Takeaways

- **Container Queries (`@container`)** let reusable components adapt to their own parent slot width instead of the full browser viewport.
- **`:has()`** enables pure-CSS parent selection (for example, highlighting `.field` when it contains `:user-invalid`), while **`:where()`** sets zero-specificity defaults.
- **Native CSS nesting (`&`)** reduces repetition cleanly without requiring a preprocessor build step.
- **`@layer`** establishes explicit cascade precedence (`reset`, `base`, `components`, `utilities`), preventing fragile specificity escalation.

## Related Chapters

- [Responsive Design](/book/css/03-responsive-design)
- [CSS Architecture & Tooling](/book/css/architecture-tooling)
- [Second Project: Dashboard & Component Library](/book/css/capstone-dashboard-ui)

## Practice

1. Build a `.news-card` inside a `@container` wrapper that switches from stacked to horizontal at `420px`.
2. Style a `.form-group` wrapper with a green border when it `:has(input:valid)` and red when it `:has(input:user-invalid)`.
3. Organize a small stylesheet into `@layer reset, components, utilities` and test override priority.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Give the wrapper `container-type: inline-size` and transition `.news-card` from a 1-column stack to a 2-column row at `420px`:

```css
.card-slot { container-type: inline-size; width: 100%; }

.news-card { display: grid; gap: 1rem; }

@container (min-width: 420px) {
  .news-card {
    grid-template-columns: 140px minmax(0, 1fr);
    align-items: center;
  }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`:user-invalid` waits until the user interacts before turning red, avoiding premature errors on empty forms:

```css
.form-group {
  border: 1px solid #3f3f46;
  border-radius: 10px;
  padding: 0.75rem;
}

.form-group:has(input:valid) { border-color: #22c55e; }
.form-group:has(input:user-invalid) { border-color: #ef4444; }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Declare layer order on line 1; `@layer utilities` wins over `@layer components` even if the component selector has higher specificity:

```css
@layer reset, components, utilities;

@layer components {
  .card .btn { padding: 0.75rem 1.25rem; } /* higher specificity (0,2,0) */
}

@layer utilities {
  .p-0 { padding: 0; } /* lower specificity (0,1,0), yet WINS! */
}
```

</details>
