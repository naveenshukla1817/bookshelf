---
title: "04. Advanced Selectors"
order: 4
readTime: "4 min"
level: "Beginner"
---

# Advanced Selectors

How can you style a custom toggle switch with zero JavaScript, highlight every third item in a dynamic list, or tighten spacing only between consecutive paragraphs—all from pure CSS selectors?

## The Mental Model: Selecting by Neighborhood and Pattern

Basic selectors look **downward** (`.card p`). Advanced selectors look **sideways** (`+`, `~`), match **patterns** (`:nth-child(An+B)`), and bundle **groups** (`:is()`, `:not()`) so you write expressive rules without littering HTML with extra helper classes.

## Sibling Combinators (`+` and `~`)

- **Adjacent sibling (`A + B`)**: matches `B` *only* when it immediately follows `A` under the same parent.
- **General sibling (`A ~ B`)**: matches *every* `B` appearing anywhere after `A` under the same parent.

```css
/* Lobotomized owl pattern: vertical rhythm between stacked siblings only */
.prose > * + * {
  margin-top: 1rem;
}

/* Style a label or panel immediately after a checked checkbox */
.toggle-input:checked + .toggle-track {
  background: #3b82f6;
}

/* Dim all items AFTER the currently hovered item */
.step:hover ~ .step {
  opacity: 0.55;
}
```

## Matching Patterns With `:is()`, `:not()`, and `:nth-child(An+B)`

`:is()` groups long selector lists cleanly while taking the highest specificity in its list, and `:not()` excludes exceptions without needing override rules:

```css
/* Cleanly target headings inside cards or modals */
:is(.card, .modal, .drawer) :is(h2, h3) {
  margin-top: 0;
  letter-spacing: -0.02em;
}

/* Border between every list item EXCEPT the last one */
.menu li:not(:last-child) {
  border-bottom: 1px solid #27272a;
}

/* An+B formulas: n starts at 0, 1, 2... */
.grid-item:nth-child(3n + 1) { border-left: 3px solid #3b82f6; } /* 1st, 4th, 7th */
.list-item:nth-child(-n + 3) { font-weight: 700; }              /* First 3 items only */
```

## State & Structural Selectors (`:focus-within`, `:target`, `::marker`)

```css
/* Highlight the entire search bar when the <input> inside receives focus */
.search-box:focus-within {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px rgb(59 130 246 / 0.25);
}

/* Highlight whichever #section-id the URL hash currently points to */
section:target {
  outline: 2px solid #f59e0b;
  scroll-margin-top: 4rem;
}

/* Restyle list bullets without hacks */
li::marker {
  color: #3b82f6;
  font-weight: 700;
}
```

## Watch Out: `:nth-child()` Counts ALL Siblings, Not Just Matching Classes

`.card:nth-child(2)` does **not** select the second `.card` if an `<h2>` sits as the first child! Use `:nth-child(2 of .card)` in modern CSS—or `:nth-of-type()` when filtering by tag name.

## Key Takeaways

- Sibling combinators (`+` for adjacent, `~` for following siblings) unlock patterns like vertical prose rhythm (`.prose > * + *`) and pure-CSS toggles (`:checked + .panel`).
- `:is()` groups selector lists concisely while adopting the highest specificity in the list, and `:not()` removes edge-case overrides like `:last-child` borders.
- `:focus-within` styles a parent container whenever any descendant receives focus, improving form clarity.
- `:nth-child(An+B)` counts *all* sibling elements unless filtered with `:nth-child(An+B of .class)` or `:nth-of-type()`.

## Related Chapters

- [Selectors, Cascade & Specificity](/book/css/selectors-cascade)
- [Pseudo-classes & Pseudo-elements](/book/css/pseudo)
- [Modern CSS](/book/css/modern-css)

## Practice

1. Build a zero-JS FAQ accordion or custom switch using `.toggle:checked + .panel` and test keyboard toggling with `Space`.
2. Add a bottom divider to every `.nav-item` except the last one using `:not(:last-child)`.
3. Highlight an entire `.input-group` border whenever its inner `<input>` is focused using `:focus-within`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Hide `.panel` by default and reveal it when the immediately preceding checkbox `.toggle` is checked (keep the checkbox visually hidden cleanly, not `display: none`, so `Space` still toggles it):

```css
.panel { display: none; padding: 0.75rem 0; }
.toggle:checked + .panel { display: block; }
```

Ensure the `<label for="...">` precedes or wraps the `<input type="checkbox" class="toggle">` placed right before `.panel`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`:not(:last-child)` avoids writing a second reset rule just to clear the trailing item's border:

```css
.nav-item:not(:last-child) {
  border-bottom: 1px solid #27272a;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`:focus-within` matches the parent `.input-group` whenever any descendant `<input>` or `<button>` receives focus:

```css
.input-group {
  border: 1px solid #3f3f46;
  border-radius: 10px;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.input-group:focus-within {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px rgb(59 130 246 / 0.25);
}
```

</details>
