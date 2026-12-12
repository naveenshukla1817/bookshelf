---
title: "09. Lists, Tables & Forms Styling"
order: 9
readTime: "6 min"
level: "Intermediate"
---

# Lists, Tables & Forms Styling

Why do native checkboxes, select dropdowns, and data tables look like 1998 unless you explicitly override them—and how can a single CSS property theme every checkbox and radio button in your app?

## The Mental Model: Stripping Browser Chrome Without Stripping Semantics

Browsers ship opinionated default widgets for `<ol>`, `<table>`, and `<input>`. Great UI styling replaces visual clutter (cramped borders, default bullets) while preserving native keyboard navigation, focus rings, and screen-reader behavior.

## Custom Lists & Automatic CSS Counters

Instead of hardcoding step numbers in HTML, let CSS increment counters automatically:

```css
.step-list {
  list-style: none;
  padding-left: 0;
  counter-reset: step-counter;
}

.step-list li {
  counter-increment: step-counter;
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.step-list li::before {
  content: counter(step-counter);
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 999px;
  background: #2563eb;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  display: grid;
  place-items: center;
}
```

## Crisp, Readable Data Tables

```css
.table-wrap {
  overflow-x: auto; /* Keep wide tables scrollable on mobile */
}

.data-table {
  width: 100%;
  border-collapse: collapse;  /* Merge double cell borders into clean 1px lines */
  text-align: left;
}

.data-table th,
.data-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #27272a;
}

.data-table th {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #a1a1aa;
}

.data-table tbody tr:hover {
  background: rgb(255 255 255 / 0.04);
}
```

## Modern Form Controls, `accent-color` & `cursor`

```css
:root {
  accent-color: #3b82f6; /* Instantly themes checkboxes, radios, range sliders! */
}

.field-input {
  width: 100%;
  padding: 0.65rem 0.9rem;
  border: 1px solid #3f3f46;
  border-radius: 10px;
  background: #18181b;
  color: #f4f4f5;
}

button:not(:disabled) { cursor: pointer; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
```

## Watch Out: Removing Outlines Without Replacement

Writing `input:focus { outline: none; }` without adding a high-contrast border or `box-shadow` leaves keyboard users completely blind to where focus is! Always pair `outline: none` with a clear `:focus-visible` indicator.

## Key Takeaways

- CSS counters (`counter-reset`, `counter-increment`, `counter(...)`) generate styled step badges automatically without extra HTML numbers.
- Data tables stay crisp and mobile-safe when wrapped in `overflow-x: auto` with `border-collapse: collapse` and subtle row hover shading.
- A single `accent-color` declaration on `:root` or a form instantly themes native checkboxes, radio buttons, and range sliders while keeping built-in accessibility intact.
- Never suppress `:focus` outlines without providing an equally visible `:focus-visible` border or ring.

## Related Chapters

- [Pseudo-classes & Pseudo-elements](/book/css/pseudo)
- [Advanced Selectors](/book/css/advanced-selectors)
- [Accessibility (HTML)](/book/html/10-accessibility)

## Practice

1. Build a numbered 4-step onboarding checklist using `counter-reset` and `counter-increment` with circular step badges.
2. Style a responsive pricing comparison table inside an `overflow-x: auto` wrapper with `border-collapse: collapse` and row hover highlights.
3. Set `accent-color: #10b981` on a form containing checkboxes, radio buttons, and a `<input type="range">` slider.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Initialize the counter on the `<ol>` and render each incrementing number inside `li::before`:

```css
.checklist {
  list-style: none;
  padding-left: 0;
  counter-reset: step;
  display: grid;
  gap: 0.75rem;
}

.checklist li {
  counter-increment: step;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.checklist li::before {
  content: counter(step);
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 999px;
  background: #2563eb;
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Wrap the `<table>` in a horizontal scroll container so narrow viewports scroll the table instead of overflowing the page:

```css
.table-wrap { overflow-x: auto; }

.pricing-table {
  width: 100%;
  min-width: 520px;
  border-collapse: collapse;
}

.pricing-table th,
.pricing-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #27272a;
}

.pricing-table tbody tr:hover {
  background: rgb(255 255 255 / 0.04);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Apply `accent-color: #10b981` directly on the `<form>` element so every native control inside inherits the emerald accent while keeping native keyboard and screen-reader support:

```css
.settings-form {
  accent-color: #10b981;
  display: grid;
  gap: 1rem;
}
```

</details>
