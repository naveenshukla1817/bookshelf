---
title: "06. Colors & Typography"
order: 6
readTime: "4 min"
level: "Beginner"
---

# Colors & Typography

Why do two colors that look equally bright in RGB (`#ff0000` red and `#ffff00` yellow) behave wildly differently for text readability—and how do CSS custom properties make dark/light theming effortless?

## The Mental Model: Tokens + Readable Hierarchy

Great UI design relies on two things: **design tokens** (CSS variables for consistent palette & scale) and **typographic contrast** (clear size hierarchy, generous line-height, and high text contrast).

## Modern Color Formats & CSS Variables

```css
:root {
  color-scheme: dark;
  --bg: #09090b;
  --surface: #18181b;
  --text: #f4f4f5;
  --muted: #a1a1aa;
  --accent: oklch(68% 0.18 255);  /* perceptually uniform blue */
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: "Manrope", system-ui, -apple-system, sans-serif;
  font-size: 1rem;
  line-height: 1.7;
}
```

- `rgb(37 99 235 / 0.15)` uses modern space-separated syntax with alpha transparency.
- `hsl(221 83% 53%)` lets you tweak lightness/saturation intuitively for hover states.
- `oklch()` keeps perceived brightness consistent across every hue!

## Typography Rules That Instantly Upgrade Any Page

```css
h1, h2, h3 {
  line-height: 1.2;
  letter-spacing: -0.02em;
  text-wrap: balance;       /* prevents awkward single-word last lines! */
}

p {
  line-height: 1.75;
  color: var(--muted);
  text-wrap: pretty;
}
```

Always check WCAG contrast: normal text needs at least **4.5:1** contrast against its background; large headings (`>= 24px`) need **3:1**.

## Watch Out: Unitless `line-height` vs. Fixed `px`

Never write `line-height: 24px` on `body`! Children with larger fonts (`h1` at `36px`) inherit `24px` literally and collide vertically. Always use **unitless** `line-height: 1.6` so it scales automatically with each element's font size.

## Key Takeaways

- Store colors as semantic CSS custom properties (`--bg`, `--surface`, `--text`, `--accent`) on `:root` so theme updates propagate everywhere.
- Modern `oklch()` keeps perceived brightness consistent across hues, avoiding washed-out yellows or overly dark blues.
- Use unitless `line-height` (`1.2` for headings, `1.65–1.75` for body) along with `text-wrap: balance` and `text-wrap: pretty` for clean line breaks.
- Verify WCAG contrast ratios (`4.5:1` for normal text, `3:1` for large headings) in browser DevTools.

## Related Chapters

- [Text, Fonts & Web Fonts](/book/css/text-fonts-webfonts)
- [Theming & Dark Mode](/book/css/theming-dark-mode)
- [Accessibility (HTML)](/book/html/10-accessibility)

## Practice

1. Define a `:root` palette of 5 custom properties (`--bg`, `--surface`, `--text`, `--muted`, `--accent`) and apply them to a card layout.
2. Add `text-wrap: balance` to headings and verify how multi-line titles break more evenly.
3. Test your text/background pair in DevTools' built-in contrast checker to ensure `>= 4.5:1`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Define the 5 tokens on `:root` and consume them with `var(...)` inside `.card`:

```css
:root {
  --bg: #09090b;
  --surface: #18181b;
  --text: #f4f4f5;
  --muted: #a1a1aa;
  --accent: oklch(68% 0.18 255);
}

body { background: var(--bg); color: var(--text); }
.card { background: var(--surface); border-top: 3px solid var(--accent); padding: 1.25rem; }
.card p { color: var(--muted); }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`text-wrap: balance` distributes words evenly across lines in short headings so the final line isn't a lonely single orphan word:

```css
h1, h2, h3 {
  text-wrap: balance;
  line-height: 1.2;
}
```

Resize the container narrower to see multi-line headings rebalance into roughly equal line lengths.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In Chrome DevTools, inspect any `<p>` element, click the color swatch next to `color` in the **Styles** pane, and expand **Contrast ratio**. Confirm the checkmark next to **AA (4.5:1)** is green—for example, `#a1a1aa` on `#18181b` yields roughly `6.8:1`, comfortably passing WCAG AA.

</details>
