---
title: "07. Arrays & Objects"
order: 7
readTime: "4 min"
level: "Beginner"
---

# Arrays & Objects

Why does `const copy = user; copy.name = "Ravi";` unexpectedly mutate the *original* `user`—and why does `[10, 2, 1].sort()` sort `10` BEFORE `2`?!

## The Mental Model: Variables Hold References to Objects

Objects and arrays live in heap memory; variables hold pointers (references) to them. Copying the variable copies the pointer, not the data! And JavaScript's `.sort()` sorts **strings** alphabetically by default unless you supply a numeric comparator.

```diagram
{
  "type": "memory",
  "title": "Reference vs Value Copy in Heap Memory",
  "caption": "Assigning a primitive copies the value, whereas assigning an object copies the heap reference; structuredClone allocates a separate object.",
  "regions": [
    {
      "name": "Stack (Bindings)",
      "cells": [
        { "id": "s1", "addr": "frame", "label": "let a", "value": "10", "tone": "emerald" },
        { "id": "s2", "addr": "frame", "label": "let b = a", "value": "10 (value)", "tone": "emerald" },
        { "id": "s3", "addr": "frame", "label": "user", "value": "-> #0xA1", "tone": "amber" },
        { "id": "s4", "addr": "frame", "label": "copy = user", "value": "-> #0xA1", "tone": "rose" },
        { "id": "s5", "addr": "frame", "label": "deep", "value": "-> #0xB4", "tone": "accent" }
      ]
    },
    {
      "name": "Heap (Objects)",
      "cells": [
        { "id": "h1", "addr": "#0xA1", "label": "user obj", "value": "{name:'Ravi'}", "tone": "amber" },
        { "id": "h2", "addr": "#0xB4", "label": "cloned", "value": "{name:'Asha'}", "tone": "accent" }
      ]
    }
  ],
  "pointers": [
    { "from": "s3", "to": "h1", "label": "shared ref" },
    { "from": "s4", "to": "h1" },
    { "from": "s5", "to": "h2", "label": "new copy" }
  ]
}
```

## Transforming Arrays Without Mutation

Master these non-mutating array pipelines—they power almost every React/Next.js and Node codebase:

```javascript
const books = [
  { title: "Python", chapters: 12, category: "General" },
  { title: "HTML5", chapters: 18, category: "Web Dev" },
  { title: "CSS3", chapters: 14, category: "Web Dev" },
];

// map -> transform, filter -> keep matches, reduce -> combine
const webTitles = books
  .filter((b) => b.category === "Web Dev")
  .map((b) => b.title.toUpperCase());

const totalChapters = books.reduce((sum, b) => sum + b.chapters, 0);

// Safe numeric sort (use .toSorted() to avoid mutating original array!)
const nums = [10, 2, 1];
const sorted = [...nums].sort((a, b) => a - b);

console.log(webTitles, totalChapters, sorted);  // ['HTML5', 'CSS3'] 44 [1, 2, 10]
```

## Destructuring, Optional Chaining (`?.`) & Spread

```javascript
const user = { name: "Asha", profile: { city: "Hyderabad" } };

// Destructure with rename + fallback default
const { name, role = "Student" } = user;

// Optional chaining avoids "Cannot read properties of undefined"
const zip = user.address?.postalCode ?? "N/A";

// Shallow immutable update
const updatedUser = { ...user, role: "Mentor" };
console.log(name, role, zip, updatedUser);
```

## Watch Out: Shallow Copy Trap With Nested Objects

`{ ...user }` copies only the **top level**! Modifying `updatedUser.profile.city = "Pune"` still mutates `user.profile.city`. For deep cloning JSON-safe data, use the built-in `structuredClone(user)`.

## Key Takeaways

- Variables store **references** to objects and arrays in heap memory, so `const copy = user` aliases the same object rather than cloning it.
- Use `.filter()`, `.map()`, `.reduce()`, and `[...arr].sort((a, b) => a - b)` (or `.toSorted()`) to transform arrays without mutating originals.
- Destructuring, optional chaining (`?.`), and nullish coalescing (`??`) let you read nested properties safely and concisely.
- Spread (`{ ...obj }`) creates a **shallow** copy; use `structuredClone(obj)` when nested objects must be isolated.

## Related Chapters

- [Arrays & Objects Complete](/book/javascript/arrays-objects-complete)
- [Operators, Conditionals & Loops](/book/javascript/operators-conditionals-loops)
- [State Immutability in React](/book/react/07-state-immutability)

## Practice

1. Given an array of cart items `{ name, price, qty }`, compute the grand total using `.reduce()`.
2. Sort an array of objects by `price` ascending without mutating the original array.
3. Deep-clone a nested object with `structuredClone` and verify changing the clone leaves the original untouched.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const cart = [
  { name: "JS Book", price: 25, qty: 2 },
  { name: "Notebook", price: 10, qty: 3 },
];

const grandTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
console.log(grandTotal); // 80
```

Passing `0` as the initial accumulator ensures an empty cart returns `0` cleanly.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Clone first with spread `[...items]` (or use `.toSorted()`), then pass a numeric comparator `(a, b) => a.price - b.price`:

```javascript
const items = [
  { name: "Keyboard", price: 80 },
  { name: "Mouse", price: 25 },
  { name: "Monitor", price: 240 },
];

const sorted = items.toSorted((a, b) => a.price - b.price);
// Or: const sorted = [...items].sort((a, b) => a.price - b.price);

console.log(sorted[0].name); // "Mouse"
console.log(items[0].name);  // "Keyboard" (original untouched)
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const original = { name: "Asha", profile: { city: "Hyderabad" } };
const cloned = structuredClone(original);

cloned.profile.city = "Pune";

console.log(original.profile.city); // "Hyderabad"
console.log(cloned.profile.city);   // "Pune"
```

Unlike `{ ...original }`, `structuredClone()` recursively duplicates nested objects and arrays.

</details>
