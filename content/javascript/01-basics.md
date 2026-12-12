---
title: "02. JavaScript Basics"
order: 2
readTime: "4 min"
level: "Beginner"
---

# JavaScript Basics

Why does `"5" - 2` equal `3` in JavaScript while `"5" + 2` gives `"52"`, and why does `typeof null` famously lie and say `"object"`?

## The Mental Model: The Interactive Brain of the Web

HTML gives a page structure and CSS gives it style—**JavaScript** adds memory, logic, and reaction. Every time a modal opens, a search bar filters instantly, or progress saves locally, JavaScript is running inside the browser's V8/SpiderMonkey engine.

## Variables: `const` First, `let` When Needed

Forget `var` in modern JavaScript. Use `const` by default so values cannot be accidentally reassigned, and switch to `let` only when a binding genuinely changes (like a counter).

```javascript
const appName = "CodeShelf";
let completedChapters = 0;

completedChapters += 1;
console.log(`${appName}: ${completedChapters} done`);
```

Note: `const` locks the **binding**, not the inside of an object or array—you can still push items into a `const` array.

## Primitive Values & Strict Equality

JavaScript has seven primitives: `string`, `number`, `boolean`, `undefined`, `null`, `bigint`, and `symbol`.

| Value | Meaning | `Boolean(val)` |
| :--- | :--- | :---: |
| `0`, `-0`, `NaN` | Zero or invalid math result | `false` |
| `""` | Empty string | `false` |
| `null`, `undefined` | Empty or unassigned | `false` |
| `"0"`, `[]`, `{}` | Non-empty string, array, object | **`true`!** |

Always compare with **`===` and `!==`** (strict equality). Loose `==` converts types behind your back (`0 == ""` and `false == "0"` are both `true`!).

```javascript
console.log(5 === "5");   // false (different types!)
console.log(5 == "5");    // true  (sneaky coercion — avoid!)

// Nullish coalescing (??) falls back ONLY on null or undefined:
const savedCount = 0;
console.log(savedCount || 10);  // 10 (BUG: 0 is falsy!)
console.log(savedCount ?? 10);  // 0  (SAFE!)
```

## Watch Out: Implicit Type Coercion & `NaN`

If math fails (like `Number("abc")`), JS produces `NaN` ("Not a Number")—and amazingly, `NaN === NaN` is `false`! Always check with `Number.isNaN(value)`.

## Key Takeaways

- Default to `const` for variables and only use `let` when a binding genuinely needs reassignment; avoid `var`.
- JavaScript has seven primitive types, and `typeof null === "object"` is a long-standing historical quirk (`Array.isArray()` checks arrays).
- Always use strict equality (`===` / `!==`) and nullish coalescing (`??`) so `0`, `""`, and `false` are never treated as missing.
- Check for invalid numeric conversions with `Number.isNaN(val)` because `NaN === NaN` is always `false`.

## Related Chapters

- [Setup & How JavaScript Runs](/book/javascript/00-setup-how-js-runs)
- [Operators, Conditionals & Loops](/book/javascript/operators-conditionals-loops)
- [Strings, Numbers, Math & Template Literals](/book/javascript/strings-numbers-math)

## Practice

1. Convert user string `"42"` to a number, double it, and handle non-numeric input safely with `Number.isNaN()`.
2. Demonstrate why `??` beats `||` when a legitimate setting is `0` or `""`.
3. Predict the outputs of `typeof null`, `typeof []`, and `Array.isArray([])`, then test in the browser console.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
function doubleInput(raw) {
  const num = Number(raw.trim());
  if (raw.trim() === "" || Number.isNaN(num)) {
    return null;
  }
  return num * 2;
}

console.log(doubleInput("42"));  // 84
console.log(doubleInput("abc")); // null
```

`Number("abc")` produces `NaN`, which `Number.isNaN()` catches reliably (unlike `=== NaN`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const volume = 0;
const label = "";

console.log(volume || 50); // 50 (BUG: 0 is falsy)
console.log(volume ?? 50); // 0  (SAFE: ?? checks only null/undefined)

console.log(label || "Default"); // "Default" (BUG: empty string is falsy)
console.log(label ?? "Default"); // ""        (SAFE)
```

`??` only falls back for `null` or `undefined`, preserving valid falsy values like `0` and `""`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
console.log(typeof null);        // "object" (historical JS quirk)
console.log(typeof []);          // "object" (arrays are specialized objects)
console.log(Array.isArray([]));  // true
```

Because `typeof` returns `"object"` for both `null` and arrays, always check `val === null` for null and `Array.isArray(val)` for arrays.

</details>
