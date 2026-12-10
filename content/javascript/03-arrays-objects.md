---
title: "03. Arrays & Objects"
order: 3
readTime: "11 min"
level: "Beginner"
---

# Arrays & Objects

Why does `const copy = user; copy.name = "Ravi";` unexpectedly mutate the *original* `user`—and why does `[10, 2, 1].sort()` sort `10` BEFORE `2`?!

## The Mental Model: Variables Hold References to Objects

Objects and arrays live in heap memory; variables hold pointers (references) to them. Copying the variable copies the pointer, not the data! And JavaScript's `.sort()` sorts **strings** alphabetically by default unless you supply a numeric comparator.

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

## Practice

1. Given an array of cart items `{ name, price, qty }`, compute the grand total using `.reduce()`.
2. Sort an array of objects by `price` ascending without mutating the original array.
3. Deep-clone a nested object with `structuredClone` and verify changing the clone leaves the original untouched.
