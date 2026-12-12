---
title: "08. Arrays & Objects Complete"
order: 8
readTime: "4 min"
level: "Beginner"
---

# Arrays & Objects Complete

Why does `arr.splice(1, 2)` permanently mutate your array while `arr.slice(1, 2)` leaves it untouched—and how can `Object.entries()` let you filter and transform an object just like an array?

## The Mental Model: Non-Mutating Queries vs. In-Place Edits

Modern JavaScript favors **predictable, non-mutating transformations** (`slice`, `toSorted`, `find`, `flat`) when deriving UI state, while keeping explicit mutating methods (`push`, `splice`) strictly for local builders. Understanding which methods return a new array versus modifying the original prevents subtle state bugs.

## Essential Array Methods Beyond `map` and `filter`

| Method | Purpose | Mutates original? |
| :--- | :--- | :---: |
| `.find(fn)` | First matching element (or `undefined`) | No |
| `.some(fn)` / `.every(fn)` | Boolean check: at least one / all match | No |
| `.includes(val)` | Checks if primitive/reference exists | No |
| `.at(-1)` | Reads from end (`-1` = last item!) | No |
| `.slice(start, end)` | Copies a sub-range | No |
| `.splice(start, del, ...items)` | Removes/inserts items **in place** | **Yes** |
| `.flat(depth)` | Flattens nested arrays (`[[1], [2]].flat()`) | No |

```javascript
const tasks = [
  { id: 1, title: "Read ch 8", done: true },
  { id: 2, title: "Build demo", done: false },
];

const nextTask = tasks.find((t) => !t.done);      // { id: 2, ... }
const anyPending = tasks.some((t) => !t.done);    // true
const lastTask = tasks.at(-1);                    // cleaner than tasks[tasks.length - 1]

// Copy safely before removing index 0 (never mutate React/UI state directly!)
const remaining = tasks.slice(1);
```

## Object Inspection: `keys`, `values`, `entries` & `fromEntries`

Objects aren't directly iterable with `.map()` or `.filter()`, so convert them to `[key, value]` pairs with `Object.entries()`, transform the array, and rebuild with `Object.fromEntries()`:

```javascript
const prices = { jsBook: 29, cssBook: 19, htmlBook: 0 };

console.log(Object.keys(prices));   // ["jsBook", "cssBook", "htmlBook"]
console.log(Object.values(prices)); // [29, 19, 0]

// Filter out free books and apply 20% markup to paid ones
const paidOnly = Object.fromEntries(
  Object.entries(prices)
    .filter(([, price]) => price > 0)
    .map(([name, price]) => [name, Math.round(price * 1.2)])
);
console.log(paidOnly); // { jsBook: 35, cssBook: 23 }
```

## Array Destructuring & Rest Parameters

Unpack array positions directly into named variables, skip elements with commas, and capture remaining items with `...rest`:

```javascript
const queue = ["Alice", "Bob", "Charlie", "Dana"];
const [first, , third, ...others] = queue;

console.log(first);  // "Alice"
console.log(third);  // "Charlie"
console.log(others); // ["Dana"]
```

## Watch Out: Mutating Shared Arrays with `.splice()` or `.sort()`

Calling `items.splice(0, 1)` or `items.sort()` edits `items` in place—which silently breaks callers still holding a reference to `items`. Use `.slice()`, `[...items].sort()`, or ES2023 `.toSorted()` and `.toSpliced()` when you want a fresh copy.

## Key Takeaways

- Prefer non-mutating methods (`.find()`, `.some()`, `.every()`, `.slice()`, `.at()`, `.toSorted()`) over in-place mutators like `.splice()` and `.sort()` when deriving UI state.
- Use `Object.entries(obj)` to map or filter objects as `[key, value]` pairs, then convert back with `Object.fromEntries()`.
- Array destructuring (`const [first, , third, ...rest] = arr`) unpacks positional values cleanly without mutating the source array.

## Related Chapters

- [Arrays & Objects](/book/javascript/03-arrays-objects)
- [Map, Set, Iterators & Generators](/book/javascript/11-iterators-generators-sets-maps)
- [Operators, Conditionals & Loops](/book/javascript/operators-conditionals-loops)

## Practice

1. Given an array of users with `{ id, name, active }`, use `.find()`, `.some()`, and `.every()` to check status and locate a specific user by `id`.
2. Use `Object.entries()` and `Object.fromEntries()` to convert an object of `{ item: celsiusTemp }` values into Fahrenheit.
3. Extract the first two items and the remaining tail of a leaderboard array using array destructuring and `...rest`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const users = [
  { id: 1, name: "Asha", active: true },
  { id: 2, name: "Ravi", active: false },
];

const target = users.find((u) => u.id === 2);      // { id: 2, name: "Ravi", active: false }
const hasInactive = users.some((u) => !u.active);  // true
const allActive = users.every((u) => u.active);    // false
```

`.some()` and `.every()` short-circuit early as soon as the result is known.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const celsius = { kitchen: 22, serverRoom: 18, patio: 30 };

const fahrenheit = Object.fromEntries(
  Object.entries(celsius).map(([room, c]) => [room, Math.round((c * 9) / 5 + 32)])
);

console.log(fahrenheit); // { kitchen: 72, serverRoom: 64, patio: 86 }
```

Converting to entries lets you use standard array `.map()` and rebuild a fresh object cleanly.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const leaderboard = ["Maya", "Liam", "Noah", "Zoe"];
const [firstPlace, secondPlace, ...runnersUp] = leaderboard;

console.log(firstPlace);  // "Maya"
console.log(secondPlace); // "Liam"
console.log(runnersUp);   // ["Noah", "Zoe"]
```

The rest element `...runnersUp` always collects remaining items into a new array without modifying `leaderboard`.

</details>
