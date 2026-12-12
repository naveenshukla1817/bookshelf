---
title: "07. Text, Fonts & Web Fonts"
order: 7
readTime: "4 min"
level: "Beginner"
---

# Text, Fonts & Web Fonts

Why do custom web fonts sometimes cause all page text to vanish invisibly for two seconds on slow connections—and how do four lines of CSS clamp an unpredictable article excerpt to three clean lines with an ellipsis?

## The Mental Model: Ink Flow, Metrics, and Fallback Choreography

Typography styling operates in two layers: **font selection** (`@font-face`, weights, variable axes) loads the letterforms, while **text layout** (`white-space`, `text-overflow`, `line-clamp`, `text-wrap`) controls how those glyphs wrap, align, and truncate inside a box.

## Loading Custom Fonts Safely With `@font-face`

Self-hosting `.woff2` files keeps fonts fast and private. Always set `font-display: swap` so visitors read fallback text immediately instead of staring at blank space (FOIT):

```css
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter-var.woff2") format("woff2");
  font-weight: 100 900;     /* Variable font weight range */
  font-style: normal;
  font-display: swap;       /* Show system font immediately, then swap */
}

body {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  font-variant-numeric: tabular-nums; /* Align numbers cleanly in tables */
}
```

## Text Formatting, Wrapping & Multi-Line Clamping

| Property | Purpose | Typical Value |
| :--- | :--- | :--- |
| `text-align` | Horizontal alignment (`start` / `end` / `center`) | `start` (respects RTL) |
| `text-decoration` | Underline style, thickness, and offset | `underline 2px` + `text-underline-offset: 4px` |
| `text-transform` | Visual casing without altering HTML | `uppercase` + `letter-spacing: 0.06em` |
| `white-space` | Collapse spaces & control line breaks | `nowrap` or `pre-wrap` |
| `text-wrap` | Balanced multi-line headings | `balance` (headings), `pretty` (body) |

```css
/* Single-line ellipsis truncation */
.badge-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Multi-line clamp to exactly 3 lines */
.card-excerpt {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

## Watch Out: Missing `font-weight` Declarations Cause Faux-Bold Smearing

If you load `@font-face` only for `font-weight: 400` and apply `font-weight: 700` to `<h1>`, the browser stretches the regular glyphs into blurry **faux bold**. Always register matching weight files (or a variable font range like `100 900`).

## Key Takeaways

- Self-hosting `.woff2` variable fonts with `font-display: swap` prevents invisible text delays (FOIT) while keeping typography fast.
- Register the full weight range (such as `font-weight: 100 900`) or individual weight files in `@font-face` so browsers never synthesize blurry faux-bold text.
- Combine `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` for single-line truncation, or `-webkit-line-clamp` for multi-line excerpts.
- `font-variant-numeric: tabular-nums` and `text-underline-offset` sharpen numeric tables and prose links with minimal CSS.

## Related Chapters

- [Colors & Typography](/book/css/04-colors-typography)
- [Units & Sizing](/book/css/units-sizing)
- [Syntax, Shorthands & Inheritance](/book/css/00-syntax-shorthands-inheritance)

## Practice

1. Style a card headline with `text-wrap: balance` and clamp its summary paragraph to 2 lines using `-webkit-line-clamp: 2`.
2. Add `text-underline-offset: 4px` and `text-decoration-thickness: 2px` to prose links so underlines never collide with descenders (`g`, `y`, `p`).
3. Create a numeric price column using `font-variant-numeric: tabular-nums` and verify vertical decimal alignment.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Balance the heading lines and clamp the excerpt cleanly to 2 lines:

```css
.card-title {
  text-wrap: balance;
  line-height: 1.25;
}

.card-summary {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Offsetting the underline below descenders keeps links crisp and readable:

```css
.prose a {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`tabular-nums` forces digits `0`–`9` into equal advance widths so prices align vertically column-by-column:

```css
.price-cell {
  font-variant-numeric: tabular-nums;
  text-align: right;
}
```

</details>
