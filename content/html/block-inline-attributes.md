---
title: "05. Block, Inline & Global Attributes"
order: 5
readTime: "7 min"
level: "Beginner"
---

# Block, Inline & Global Attributes

Why does setting `width: 200px` on a `<div>` work immediately, while setting `width: 200px` on a `<span>` gets completely ignored?

## The Mental Model: Bricks vs. Highlighted Words

HTML elements fall into two classic flow categories:
- **Block elements** (`<div>`, `<p>`, `<h1>`, `<ul>`, `<section>`) act like stacked bricks: each starts on a new line, stretches 100% of available width, and respects `width`, `height`, and vertical `margin`.
- **Inline elements** (`<span>`, `<a>`, `<strong>`, `<code>`) act like words inside a sentence: they sit side-by-side, wrap naturally, and ignore `width` / `height` and top/bottom margins.

```html
<!-- Block: stacks vertically -->
<div class="card">Card 1</div>
<div class="card">Card 2</div>

<!-- Inline: stays on the same line -->
<p>Read <span class="badge">Chapter 5</span> before moving on.</p>
```

Use `<div>` and `<span>` as **last-resort containers** for styling hooks only when no semantic tag (`<article>`, `<nav>`, `<strong>`, `<time>`) fits.

## Global Attributes Every Element Understands

Almost any HTML element accepts these universal attributes:

| Attribute | Purpose | Example |
| :--- | :--- | :--- |
| `id` | Unique identifier on the page (only 1 per page!) | `id="pricing"` |
| `class` | Reusable styling/JS hook (multiple allowed) | `class="btn primary"` |
| `data-*` | Custom metadata read safely by JavaScript | `data-book="python"` |
| `hidden` | Hides element semantically until toggled | `<div hidden>` |
| `title` | Native tooltip on hover | `title="Copy snippet"` |
| `tabindex` | Controls keyboard Tab focus (`0` = focusable, `-1` = JS-only) | `tabindex="0"` |

## Watch Out: Putting Block Elements Inside `<p>` or `<a>`?

Never place a `<div>` or `<h2>` inside a `<p>`—the browser forcefully closes the `<p>` early and breaks your DOM tree! (Note: `<a>` *can* wrap block cards in HTML5, which makes whole cards clickable cleanly.)

## Practice

1. Build a paragraph containing two `<span>` tags and a `<button>`, then inspect their computed widths in DevTools.
2. Attach `data-chapter="5"` and `data-level="beginner"` attributes to a `<li>` item and inspect them via `element.dataset` in the browser console.
3. Explain why `id` must be unique per page while `class` can be repeated everywhere.
