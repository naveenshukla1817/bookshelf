---
title: "23. Responsive Part 2: Interaction & Print"
order: 23
readTime: "9 min"
level: "Advanced"
---

# Responsive Part 2: Interaction & Print

Why can checking `screen.width < 768px` fool you on a giant touchscreen iPad Pro—and how do container query units (`cqi`) and interaction media queries make UIs adapt to *how* people hold and print your page?

## The Mental Model: Device Capabilities, Not Just Screen Width

Responsive design isn't only about pixels! A laptop might have a tiny screen with a precise mouse, while a huge tablet relies on coarse fingertips—and users still print invoices, tickets, and documentation to PDF.

## Input Capability Queries (`hover` & `pointer`)

Never guess touch vs. mouse from viewport width. Ask the browser directly about the user's primary input device:

```css
/* Only apply hover-reveal animations when a real hover pointer exists */
@media (hover: hover) and (pointer: fine) {
  .card-actions {
    opacity: 0;
    transition: opacity 150ms ease;
  }
  .card:hover .card-actions {
    opacity: 1;
  }
}

/* Enlarge tap targets on touchscreens (coarse pointers) */
@media (pointer: coarse) {
  .icon-btn,
  .nav-link {
    min-width: 44px;
    min-height: 44px;
    padding: 0.75rem 1rem;
  }
}
```

## Container Query Units (`cqi` & `cqw`)

Just as `vw` scales relative to the browser window, **`1cqi`** equals 1% of the nearest query container's inline width—making component typography fluid inside *any* slot:

```css
.widget-slot {
  container-type: inline-size;
}

.widget-title {
  /* Scales smoothly with the card's own width, NOT the browser viewport */
  font-size: clamp(1rem, 4cqi + 0.5rem, 1.85rem);
}
```

## Clean Paper & PDF Output With `@media print`

```css
@media print {
  /* Strip interactive chrome that wastes ink */
  nav, .sidebar, .theme-toggle, video {
    display: none !important;
  }

  body {
    background: #ffffff;
    color: #000000;
    font-size: 11pt;
  }

  /* Reveal raw URLs beside links on paper */
  a[href^="http"]::after {
    content: " (" attr(href) ")";
    font-size: 0.85em;
  }

  pre, blockquote, table {
    break-inside: avoid; /* Don't slice a code block across two pages! */
  }
}
```

## Watch Out: Sticky `:hover` Menus on Touch Devices

Putting critical links inside a `:hover`-only dropdown traps touch users—tapping opens the menu, and tapping again navigates away or leaves hover stuck! Gate hover-only reveals behind `@media (hover: hover)` and keep touch actions visible or click-toggled.

## Practice

1. Wrap a card's hover-only `"Quick Edit"` button inside `@media (hover: hover) and (pointer: fine)` so touch users always see it.
2. Add a `@media print` stylesheet that hides navigation, switches to black-on-white text, and prevents tables from splitting mid-row with `break-inside: avoid`.
3. Size a card heading with `clamp(1.1rem, 5cqi, 2rem)` inside a `container-type: inline-size` wrapper and resize the wrapper directly.
