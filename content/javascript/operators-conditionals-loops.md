---
title: "03. Operators, Conditionals & Loops"
order: 3
readTime: "10 min"
level: "Beginner"
---

# Operators, Conditionals & Loops

Why does looping over an array with `for...in` risk dragging hidden prototype properties into your data—and when should you choose `??` instead of `||` for default values?

## The Mental Model: Traffic Signals and Assembly Lines

Conditionals act as **traffic signals** steering execution down one branch, while loops act as **assembly lines** repeating work cleanly across items. Choosing the right operator or loop keeps your intent unmistakable and avoids silent coercion traps.

## Conditionals & Logical Operators (`&&`, `||`, `??`, `?:`)

Use `if / else if / else` for multi-condition logic, `switch` (with `break`!) when comparing one value against discrete cases, and the ternary operator `condition ? a : b` for concise inline expressions.

```javascript
const role = "editor";

switch (role) {
  case "admin":
  case "editor":
    console.log("Can publish chapters");
    break;
  default:
    console.log("Read-only access");
}

// Ternary expression for concise UI labels
const unread = 3;
const badge = unread > 0 ? `${unread} new` : "All caught up";
```

Know the difference between `||` and `??` (nullish coalescing):

| Operator | Short-circuits / falls back when left side is... | Safe for `0`, `""`, `false`? |
| :--- | :--- | :---: |
| `a && b` | Truthy → evaluates and returns `b`; else returns `a` | N/A |
| `a \|\| b` | Falsy (`0`, `""`, `false`, `null`, `undefined`, `NaN`) | **No** |
| `a ?? b` | Only `null` or `undefined` | **Yes** |

```javascript
const discount = 0;
console.log(discount || 15); // 15 (BUG: 0% discount overwritten!)
console.log(discount ?? 15); // 0  (SAFE: 0 is preserved)
```

## Loops: `for`, `while`, `for...of`, and Why to Avoid `for...in` on Arrays

Use classic `for` when you need the numeric index, `while` when you loop until a condition changes, and **`for...of`** for iterating cleanly over array values, strings, `Set`, or `Map`.

```javascript
const books = ["JS", "HTML", "CSS"];

// Cleanest way to iterate values
for (const book of books) {
  console.log(book);
}

// Classic for loop when index arithmetic matters
for (let i = 0; i < books.length; i += 1) {
  console.log(`${i + 1}. ${books[i]}`);
}
```

Reserve `for...in` strictly for inspecting **object keys** (not arrays!). On an array, `for...in` gives string keys (`"0"`, `"1"`), skips guarantee of numeric order, and includes any custom enumerable properties added to the array or its prototype.

```javascript
const scores = [10, 20];
scores.extra = "oops";

for (const key in scores) {
  console.log(key); // "0", "1", "extra" — unexpected extra property!
}
```

## Watch Out: Missing `break` in `switch` & Infinite `while` Loops

Forgetting `break` inside a `switch` causes **fall-through** into the next `case`. Likewise, always make sure a `while` loop updates its exit condition on every path, even when `continue` skips part of the body.

## Practice

1. Write a `getTicketPrice(age, isStudent)` function using `if/else` and ternary operators where `0` age (infant) stays free using `??`.
2. Rewrite a `switch` statement mapping HTTP status codes (`200`, `404`, `500`) to readable messages without fall-through bugs.
3. Sum all positive numbers in `[4, -1, 7, 0, 12]` using `for...of` and `continue`, skipping negative values.
