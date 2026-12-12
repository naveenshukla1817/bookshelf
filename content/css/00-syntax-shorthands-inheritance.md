---
title: "01. Syntax, Shorthands & Inheritance"
order: 1
readTime: "4 min"
level: "Beginner"
---

# Syntax, Shorthands & Inheritance

Why does setting `font-family` on `<body>` automatically restyle every paragraph and button, while setting `border` on `<body>` leaves children completely untouched—and how can a single keyword undo your own CSS?

## The Mental Model: DNA Traits vs. Personal Accessories

Think of CSS properties as two categories: **DNA traits** (typography like `color`, `font-family`, `line-height`) pass down automatically from parent to child, while **box accessories** (`margin`, `padding`, `border`, `background`) stay strictly on the element you styled.

## Anatomy of a CSS Rule

Every stylesheet is a list of **rulesets** made of a selector and a declaration block:

```css
/* Selector -> Declaration Block */
.alert-banner {
  color: #f4f4f5;            /* property: value; */
  background-color: #18181b;
  border-left: 4px solid #3b82f6;
}
```

Unrecognized properties or syntax errors (like a missing semicolon) only invalidate that declaration—the browser skips the broken line and keeps applying valid rules.

## Clockwise Shorthands (1 to 4 Values)

Shorthand properties like `padding`, `margin`, and `border-width` compress up to four sides into one declaration following **clockwise order: Top → Right → Bottom → Left**:

```css
.box-1 { padding: 16px; }                    /* all 4 sides = 16px */
.box-2 { padding: 12px 24px; }               /* top/bottom = 12px, left/right = 24px */
.box-3 { padding: 8px 16px 24px; }           /* top = 8px, left/right = 16px, bottom = 24px */
.box-4 { padding: 4px 8px 12px 16px; }       /* top=4, right=8, bottom=12, left=16 */

/* Logical equivalents adapt automatically to RTL languages */
.card  { padding-block: 1rem; padding-inline: 1.5rem; }
```

## Controlling Inheritance Explicitly

| Keyword | What It Does | Common Use Case |
| :--- | :--- | :--- |
| `inherit` | Forces a property to copy its parent's computed value | Making `<button>` or `<a>` match parent `color` or `font` |
| `initial` | Resets to the official CSS spec default (NOT browser default!) | Clearing an inherited value back to spec baseline |
| `unset` | Acts like `inherit` for inherited traits, `initial` otherwise | Soft-resetting custom properties or text styles |
| `revert` | Rolls back to the browser's built-in user-agent styles | Restoring default `<button>` or `<ul>` behavior |

```css
button, input {
  font: inherit;   /* Inputs ignore body font unless forced to inherit! */
  color: inherit;
}

.raw-list {
  all: revert;     /* Restores browser bullets & margins cleanly */
}
```

## Watch Out: Shorthands Silently Reset Omitted Sub-Properties

Writing `background: #18181b;` on `.card:hover` resets `background-image`, `background-position`, and `background-size` back to defaults! Always use longhands (`background-color: #27272a`) when overriding a single aspect of a shorthand.

## Key Takeaways

- Typographic properties (`color`, `font-family`, `line-height`) inherit automatically from parent to child, whereas box-model properties (`margin`, `padding`, `border`, `background`) do not.
- Clockwise shorthands follow **Top → Right → Bottom → Left** (1 to 4 values), and omitted sub-properties are silently reset to defaults.
- Explicit keywords (`inherit`, `initial`, `unset`, `revert`) let you opt form controls into parent typography or roll elements back to user-agent defaults.
- Logical properties like `padding-block` and `padding-inline` adapt cleanly across left-to-right and right-to-left writing modes.

## Related Chapters

- [CSS Foundations](/book/css/01-foundations)
- [Selectors, Cascade & Specificity](/book/css/selectors-cascade)
- [Text, Fonts & Web Fonts](/book/css/text-fonts-webfonts)

## Practice

1. Write a `.pill` class using 2-value `padding` shorthand (`6px 14px`) and inspect all four computed sides in DevTools.
2. Add `font: inherit` to a `<button>` inside a custom-font `<section>` and compare before/after typography.
3. Apply `all: revert` to a nested element and observe how it differs from `all: initial`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

With two values, the first sets top and bottom (`6px`) and the second sets left and right (`14px`):

```css
.pill {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 999px;
}
```

In DevTools' **Computed** pane, `padding-top` and `padding-bottom` resolve to `6px`, while `padding-left` and `padding-right` resolve to `14px`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

User-agent stylesheets explicitly set `font` on form controls like `<button>`, which blocks inheritance from `<body>` or `<section>`. Adding `font: inherit` restores the parent's `font-family`, `font-size`, and `line-height`:

```css
section {
  font-family: "Georgia", serif;
  font-size: 1.125rem;
}

section button {
  font: inherit;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`all: initial` wipes every property back to the CSS specification's raw initial values (turning block elements like `<ul>` or `<div>` into `display: inline` and stripping list bullets/margins). `all: revert` rolls back author styles to the **browser's built-in user-agent stylesheet**, preserving native `display: block`, list markers, and default spacing:

```css
.raw-list {
  all: revert; /* keeps <ul> bullets and block layout */
}
```

</details>
