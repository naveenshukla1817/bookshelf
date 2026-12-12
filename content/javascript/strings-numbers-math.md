---
title: "06. Strings, Numbers, Math & Template Literals"
order: 6
readTime: "4 min"
level: "Beginner"
---

# Strings, Numbers, Math & Template Literals

Why does `0.1 + 0.2 === 0.3` evaluate to `false` in JavaScript—and how can a tagged template literal automatically escape dangerous HTML before it ever hits the page?

## The Mental Model: Immutable Text and IEEE-754 Binary Math

Strings in JavaScript are **immutable**—calling `.trim()` or `.replaceAll()` never edits the original string; it returns a brand-new one. Numbers (other than `BigInt`) are 64-bit binary floating-point values (IEEE-754), which represent powers of 2 exactly but approximate base-10 fractions like `0.1`.

## Essential String Methods

Modern JavaScript gives you readable, chainable string tools—no fragile index math required:

```javascript
const rawSlug = "  JS-Basics-Guide  ";
const clean = rawSlug.trim().toLowerCase().replaceAll("-", " ");
console.log(clean); // "js basics guide"

console.log(clean.includes("basics")); // true
console.log(clean.slice(0, 2));        // "js"

// Great for clocks, invoice IDs, and chapter numbers:
const chapterNum = String(4).padStart(2, "0"); // "04"
```

## Numbers, `Math`, and Floating-Point Precision

Never compare currency or decimal math directly with `===`. Either work in integer **cents** (`10 + 20 === 30`) or round cleanly for display and tolerance checks:

```javascript
console.log(0.1 + 0.2); // 0.30000000000000004

// Currency safety: compute in cents, format at the edge
const totalCents = 1999 + 499;
console.log(`$${(totalCents / 100).toFixed(2)}`); // "$24.98"

// Useful Math helpers
const prices = [12, 45, 8];
console.log(Math.max(...prices));          // 45
console.log(Math.round(4.6), Math.floor(4.9), Math.trunc(-4.9)); // 5, 4, -4

// Random integer between min and max (inclusive)
const rollDie = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
```

Also prefer `Number.parseInt("42px", 10)` and `Number.isFinite(val)` over the older global functions, which behave inconsistently on non-strings.

## Multi-Line & Tagged Template Literals

Backticks `` `...` `` preserve newlines and let you embed `${expressions}`. Even better, you can prefix a template literal with a **tag function** to intercept raw string pieces and interpolated values separately:

```javascript
function escapeHTML(strings, ...values) {
  const sanitize = (str) =>
    String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return strings.reduce((acc, part, i) => acc + part + (i < values.length ? sanitize(values[i]) : ""), "");
}

const userInput = "<script>alert(1)</script>";
const safeCard = escapeHTML`<div class="note">
  <p>${userInput}</p>
</div>`;
console.log(safeCard); // <script> is safely escaped!
```

## Watch Out: `replace()` vs. `replaceAll()` & String-to-Number Traps

Calling `"a-b-c".replace("-", "_")` only replaces the **first** match (`"a_b-c"`). Use `replaceAll()` when you want every occurrence replaced. Also remember `Number("")` silently evaluates to `0`, so validate empty strings before converting user input!

## Key Takeaways

- JavaScript strings are immutable: methods like `.trim()`, `.slice()`, and `.replaceAll()` always return a new string.
- Binary floating-point math causes decimal drift ($0.1 + 0.2 \neq 0.3$); compute currency in integer cents before formatting.
- Prefer `Number.parseInt(str, 10)`, `Number.isFinite()`, and `replaceAll()` over older global or single-match equivalents.
- Tagged template literals let a tag function inspect static chunks and interpolated values separately (ideal for auto-escaping HTML).

## Related Chapters

- [JavaScript Basics](/book/javascript/01-basics)
- [Dates, Intl & RegExp](/book/javascript/dates-intl-regexp)
- [Performance, Security & Testing](/book/javascript/12-patterns-security-testing)

## Practice

1. Format chapter numbers `1` through `12` as `"01"`, `"02"`, ..., `"12"` using `String(n).padStart(2, "0")`.
2. Write a `calculateCartTotal(items)` function that converts dollar prices to integer cents before summing so `19.99 + 0.01` never suffers floating-point drift.
3. Build a `highlight(strings, ...vals)` tagged template that wraps every interpolated value in `**...**`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const formatted = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);

console.log(formatted); // ["01", "02", ..., "12"]
```

`padStart(2, "0")` prepends `"0"` only when the string length is less than `2`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
function calculateCartTotal(items) {
  const totalCents = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * (item.qty ?? 1),
    0
  );
  return (totalCents / 100).toFixed(2);
}

console.log(calculateCartTotal([{ price: 19.99 }, { price: 0.01 }])); // "20.00"
```

`Math.round(item.price * 100)` converts prices like `19.99` into exact integer cents before adding.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
function highlight(strings, ...vals) {
  return strings.reduce(
    (out, part, i) => out + part + (i < vals.length ? `**${vals[i]}**` : ""),
    ""
  );
}

const lang = "JavaScript";
const year = 2026;
console.log(highlight`Learning ${lang} in ${year}!`);
// "Learning **JavaScript** in **2026**!"
```

`strings` always has one more element than `vals`, so checking `i < vals.length` avoids appending `undefined` on the final chunk.

</details>
