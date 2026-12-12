---
title: "07. Block, Inline & Global Attributes"
order: 7
readTime: "3 min"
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

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Block vs. Inline Box Nesting",
  "caption": "Block containers establish vertical stacks and full width; inline elements flow horizontally inside block text containers like <p>.",
  "items": [
    { "label": "<section> (Block)", "sub": "new line, 100% width", "tone": "default" },
    { "label": "<article> (Block)", "sub": "respects width / height", "tone": "accent" },
    { "label": "<p> (Block text)", "sub": "inline flow context", "tone": "amber" },
    { "label": "<span> / <a> (Inline)", "sub": "flows on same line", "tone": "emerald" }
  ]
}
```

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

## Key Takeaways

- **Block elements** (`<div>`, `<p>`, `<section>`) stack vertically and obey `width`/`height`; **inline elements** (`<span>`, `<a>`, `<strong>`) flow within a line and ignore explicit `width`/`height`.
- Global attributes (`id`, `class`, `data-*`, `hidden`, `title`, `tabindex`) work across almost every HTML tag.
- Never nest block elements like `<div>` or `<h2>` inside `<p>`, as the browser immediately closes the `<p>` tag and fractures the DOM.

## Related Chapters

- [02. HTML Foundations](/book/html/01-introduction)
- [Semantic Structure](/book/html/05-semantic-layout)
- [CSS Layout](/book/css/02-layout)

## Practice

1. Build a paragraph containing two `<span>` tags and a `<button>`, then inspect their computed widths in DevTools.
2. Attach `data-chapter="5"` and `data-level="beginner"` attributes to a `<li>` item and inspect them via `element.dataset` in the browser console.
3. Explain why `id` must be unique per page while `class` can be repeated everywhere.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<p>
  Status: <span class="tag">Draft</span> in <span class="tag">HTML5</span>
  <button type="button">Publish</button>
</p>
```

In DevTools **Computed**, the `<p>` stretches to the container's full width, while both `<span>` tags shrink-wrap tightly to their text content even if you try to set `width: 200px` on them.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<li id="item" data-chapter="5" data-level="beginner">Text &amp; Links</li>
```

In the DevTools console, `document.getElementById("item").dataset` returns `{ chapter: "5", level: "beginner" }`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

An `id` acts as a unique document anchor for fragment URLs (`#section`), `<label for="...">` bindings, `aria-describedby` references, and `getElementById()` lookups—duplicates cause ambiguous matches. By contrast, `class` groups shared styling or behavior across any number of elements.

</details>
