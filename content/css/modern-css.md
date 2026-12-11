---
title: "24. Modern CSS"
order: 24
readTime: "10 min"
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

## Practice

1. Build a `.news-card` inside a `@container` wrapper that switches from stacked to horizontal at `420px`.
2. Style a `.form-group` wrapper with a green border when it `:has(input:valid)` and red when it `:has(input:user-invalid)`.
3. Organize a small stylesheet into `@layer reset, components, utilities` and test override priority.
