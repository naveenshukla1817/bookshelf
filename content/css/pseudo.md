---
title: "18. Pseudo-classes & Pseudo-elements"
order: 18
readTime: "9 min"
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

## Practice

1. Style a form submit button with distinct `:hover`, `:active`, `:disabled`, and `:focus-visible` states.
2. Zebra-stripe a list or table using `:nth-child(even)` and highlight `:first-child`.
3. Add a decorative quote mark using `::before` and mark required labels with `.required::after`.
