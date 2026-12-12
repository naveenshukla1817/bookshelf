---
title: "18. Pseudo-classes & Pseudo-elements"
order: 18
readTime: "4 min"
level: "Intermediate"
---

# Pseudo-classes & Pseudo-elements

Why do `:hover` styles look broken when tapped on touchscreens, and why does `::before` refuse to appear on screen whenever you forget one tiny property?

## The Mental Model: States (`:`) vs. Virtual Elements (`::`)

- **Pseudo-classes (`:`)** match an element's **state or position** (`:hover`, `:focus-visible`, `:nth-child(odd)`, `:invalid`).
- **Pseudo-elements (`::`)** create or target a **virtual sub-part** inside an element (`::before`, `::after`, `::placeholder`, `::selection`).

## Interactive States & Keyboard Polish

```css
.btn {
  background: #2563eb;
  color: white;
}

.btn:hover { background: #1d4ed8; }
.btn:active { transform: translateY(1px); }

/* Show focus ring ONLY for keyboard Tab users, not mouse clicks */
.btn:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 3px;
}

.table tr:nth-child(even) {
  background: rgb(255 255 255 / 0.03);
}
```

## Virtual Decorators With `::before` and `::after`

```css
.required::after {
  content: " *";       /* MUST be set (even "") or ::after never renders! */
  color: #f87171;
}

.quote-card::before {
  content: "“";
  font-size: 3rem;
  line-height: 1;
  color: #3b82f6;
}
```

## Watch Out: Putting Crucial Content Inside `::before` / `::after`

CSS `content: "..."` is often skipped by search engines and may not be selected or copied by users. Use `::before`/`::after` purely for decorative badges, dividers, or visual indicators—keep real text in HTML.

## Key Takeaways

- Single-colon **pseudo-classes (`:`)** match interactive states or structural positions (`:hover`, `:focus-visible`, `:nth-child(even)`).
- Double-colon **pseudo-elements (`::`)** create virtual sub-elements (`::before`, `::after`, `::placeholder`), which will not render unless `content` is specified.
- `:focus-visible` shows focus outlines cleanly for keyboard navigation without flashing rings on mouse clicks.
- Never hide essential readable text inside CSS `content: "..."`; keep meaningful text in HTML for accessibility and selection.

## Related Chapters

- [Advanced Selectors](/book/css/advanced-selectors)
- [Lists, Tables & Forms Styling](/book/css/lists-tables-forms-styling)
- [DOM Events (JavaScript)](/book/javascript/04-dom-events)

## Practice

1. Style a form submit button with distinct `:hover`, `:active`, `:disabled`, and `:focus-visible` states.
2. Zebra-stripe a list or table using `:nth-child(even)` and highlight `:first-child`.
3. Add a decorative quote mark using `::before` and mark required labels with `.required::after`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Order interactive states cleanly and keep `:disabled` visibly muted with `cursor: not-allowed`:

```css
.submit-btn { background: #2563eb; color: #fff; }
.submit-btn:hover:not(:disabled) { background: #1d4ed8; }
.submit-btn:active:not(:disabled) { transform: translateY(1px); }
.submit-btn:focus-visible { outline: 2px solid #93c5fd; outline-offset: 3px; }
.submit-btn:disabled { opacity: 0.45; cursor: not-allowed; }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Target even rows for alternating shading and emphasize the first row separately:

```css
.data-list li:nth-child(even) {
  background: rgb(255 255 255 / 0.04);
}

.data-list li:first-child {
  font-weight: 700;
  border-top: 1px solid #3f3f46;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Always provide `content` on both `::before` and `::after` so the browser generates the virtual boxes:

```css
.quote-card { position: relative; padding-left: 2.5rem; }
.quote-card::before {
  content: "“";
  position: absolute;
  left: 0.5rem;
  top: 0;
  font-size: 2.5rem;
  color: #3b82f6;
}

.required::after {
  content: " *";
  color: #f87171;
}
```

</details>
