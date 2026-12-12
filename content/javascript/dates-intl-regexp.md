---
title: "09. Dates, Intl & RegExp"
order: 9
readTime: "4 min"
level: "Intermediate"
---

# Dates, Intl & RegExp

Why does `new Date(2026, 0, 15)` mean January while `new Date("2026-01-15")` can shift to January 14th in US timezones—and why can reusing a global `/g` RegExp silently skip every other match?

## The Mental Model: Timestamps, Locale Formatters, and Pattern Engines

Underneath, a JavaScript `Date` is simply an integer count of milliseconds since January 1, 1970 UTC. Formatting dates or currency manually with string concatenation breaks across timezones and languages—that's why the built-in **`Intl`** namespace exists. Meanwhile, **`RegExp`** gives you a fast, declarative pattern engine for validating, searching, and extracting structured text.

## `Date` Pitfalls & `Intl` Formatting

Watch out for two classic `Date` quirks:
1. Numeric months are **0-indexed** (`0` = January, `11` = December).
2. Parsing a date-only string like `"2026-01-15"` assumes **UTC midnight**, which becomes `Jan 14` in negative UTC offsets! Pass explicit local numbers or full ISO timestamps with timezone offsets.

Instead of hand-building `"DD/MM/YYYY"` strings or `switch` statements for month names, use `Intl.DateTimeFormat` and `Intl.NumberFormat`:

```javascript
const release = new Date("2026-06-15T12:00:00Z");

const usDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "America/New_York",
}).format(release);

const priceINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
}).format(1499.5);

console.log(usDate);   // "Jun 15, 2026"
console.log(priceINR); // "₹1,499.50"
```

## `RegExp` Flags, Named Groups, `.test()` & `.matchAll()`

Regular expressions match patterns using flags like `i` (case-insensitive), `g` (global—find all matches), and `m` (multiline `^`/`$`). Use **named capture groups** `(?<name>...)` so your extraction code stays self-documenting:

```javascript
const logLine = "ERR [2026-12-01] code=404; ERR [2026-12-02] code=500";
const pattern = /ERR \[(?<date>\d{4}-\d{2}-\d{2})\] code=(?<code>\d+)/g;

// .matchAll() returns an iterator of match objects without mutating shared state issues
for (const match of logLine.matchAll(pattern)) {
  console.log(match.groups.date, "->", match.groups.code);
}

// Validation with .test() (no /g flag!)
const isHexColor = /^#[0-9a-f]{6}$/i;
console.log(isHexColor.test("#ff9900")); // true
```

## Watch Out: Stateful `/g` RegExps with `.test()`

A RegExp with the `/g` flag stores a mutable `lastIndex` property! Calling `regex.test(str)` twice in a row advances `lastIndex` past the first match and returns `false` on the second call even for the exact same string. Never put `/g` on validation patterns used with `.test()`.

## Key Takeaways

- JavaScript `Date` months are 0-indexed (`0` = January) and date-only ISO strings (`"2026-01-15"`) parse as UTC midnight, which can shift days in local timezones.
- Use `Intl.DateTimeFormat` and `Intl.NumberFormat` for locale-aware dates, timezones, and currencies instead of manual string formatting.
- Named capture groups `(?<name>...)` with `.matchAll()` make text extraction self-documenting and stateless.
- Never attach the `/g` flag to RegExps used with `.test()` for validation, because mutable `lastIndex` causes alternating false negatives.

## Related Chapters

- [Strings, Numbers, Math & Template Literals](/book/javascript/strings-numbers-math)
- [JavaScript Basics](/book/javascript/01-basics)
- [Browser Storage & Web APIs](/book/javascript/09-browser-storage-apis)

## Practice

1. Format `new Date()` for both `"en-GB"` and `"ja-JP"` locales using `Intl.DateTimeFormat`, and format `1234567.89` as EUR currency with `Intl.NumberFormat`.
2. Write a RegExp (without `/g`) to validate strong slugs containing only lowercase letters, numbers, and hyphens.
3. Extract all `@username` mentions from a paragraph using `/@(?<user>[a-z0-9_]+)/gi` and `.matchAll()`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const now = new Date();
const uk = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(now);
const jp = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" }).format(now);

const eur = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
}).format(1234567.89);

console.log(uk, jp, eur);
```

`Intl` handles localized calendar separators, orderings, and currency symbols automatically.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const isValidSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

console.log(isValidSlug.test("js-basics-01")); // true
console.log(isValidSlug.test("-bad-slug-"));   // false
console.log(isValidSlug.test("Bad_Slug"));     // false
```

Grouping `(?:-[a-z0-9]+)*` also prevents leading, trailing, or double hyphens (`--`).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const text = "Shoutout to @asha_dev and @ravi42 for reviewing!";
const mentionRegex = /@(?<user>[a-z0-9_]+)/gi;

const users = [...text.matchAll(mentionRegex)].map((m) => m.groups.user);
console.log(users); // ["asha_dev", "ravi42"]
```

`.matchAll()` always starts at the beginning and returns an iterator of match objects with `.groups`.

</details>
