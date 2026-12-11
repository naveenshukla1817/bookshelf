---
title: "09. Lists, Tables & Forms Styling"
order: 9
readTime: "9 min"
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

## Practice

1. Build a numbered 4-step onboarding checklist using `counter-reset` and `counter-increment` with circular step badges.
2. Style a responsive pricing comparison table inside an `overflow-x: auto` wrapper with `border-collapse: collapse` and row hover highlights.
3. Set `accent-color: #10b981` on a form containing checkboxes, radio buttons, and a `<input type="range">` slider.
