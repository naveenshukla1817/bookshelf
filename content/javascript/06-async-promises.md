---
title: "13. Asynchronous JS & Promises"
order: 13
readTime: "4 min"
level: "Intermediate"
---

# Asynchronous JS & Promises

If `setTimeout(fn, 0)` has a delay of **zero** milliseconds, why does a `Promise.resolve().then(...)` STILL beat it and print first?!

## The Mental Model: One Chef, Two Order Tickets (Microtasks vs. Macrotasks)

JavaScript runs on **one main thread**. Synchronous code runs straight through the Call Stack first. When it finishes, the **Event Loop** empties the entire **Microtask Queue** (Promises) *before* picking up a single item from the **Macrotask Queue** (`setTimeout`, DOM events).

```diagram
{
  "type": "flow",
  "title": "Event Loop: Call Stack -> Microtasks -> Macrotasks",
  "caption": "After the Call Stack clears, the Event Loop drains all queued Promise microtasks before rendering or taking one task from the Macrotask Queue.",
  "nodes": [
    { "label": "Call Stack", "sub": "Sync code runs 1st", "tone": "default" },
    { "label": "Microtask Queue", "sub": "Promises (.then)", "tone": "amber" },
    { "label": "Render / Paint", "sub": "UI frame update", "tone": "accent" },
    { "label": "Macrotask Queue", "sub": "setTimeout, events", "tone": "emerald" }
  ],
  "edges": ["empty", "drain", "next tick"]
}
```

```javascript
console.log("1. Sync start");

setTimeout(() => console.log("2. Timeout (macrotask)"), 0);

Promise.resolve().then(() => console.log("3. Promise (microtask)"));

console.log("4. Sync end");
// Exact output: 1 -> 4 -> 3 -> 2
```

## Building & Chaining Promises

A `Promise` is a receipt for a future value—it starts `pending`, then settles forever as `fulfilled` (resolved) or `rejected`.

```javascript
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

wait(250)
  .then(() => "Step 1 done")
  .then((msg) => {
    console.log(msg);
    return "Step 2 done";
  })
  .catch((err) => console.error("Failed:", err))
  .finally(() => console.log("Cleanup always runs"));
```

## Parallel Promise Combinators

| Combinator | Behavior | Best For |
| :--- | :--- | :--- |
| `Promise.all([...])` | Waits for all; fails fast if **any** rejects | Loading required data together |
| `Promise.allSettled([...])` | Waits for all; returns status of each | Batch jobs where partial success is OK |
| `Promise.race([...])` | Settles with the first settled Promise | Implementing timeouts |
| `Promise.any([...])` | Resolves with the first **fulfilled** Promise | Fastest mirror/CDN fallback |

## Watch Out: The `new Promise` Anti-Pattern

Never wrap an API that already returns a Promise (like `fetch()`) inside `new Promise(...)`! Just return the existing Promise chain directly.

## Key Takeaways

- JavaScript drains the entire **Microtask Queue** (Promise `.then`/`.catch`/`.finally` callbacks) after synchronous code finishes and *before* running the next **Macrotask** (`setTimeout`, click events).
- A Promise starts `pending` and settles once as either `fulfilled` or `rejected`.
- Choose the right combinator: `Promise.all` (fail-fast), `Promise.allSettled` (collect all outcomes), `Promise.race` (first settled, great for timeouts), or `Promise.any` (first fulfilled).
- Avoid wrapping existing Promise-returning APIs like `fetch()` inside `new Promise(...)`.

## Related Chapters

- [Async/Await & Fetch API](/book/javascript/07-async-await-fetch)
- [HTTP, Fetch & CORS](/book/javascript/http-fetch-cors)
- [React useEffect & Lifecycle](/book/react/10-useeffect-lifecycle)

## Practice

1. Write `delay(ms, value)` returning a Promise that resolves to `value` after `ms` milliseconds.
2. Combine `Promise.race([fetchData(), timeout(2000)])` to enforce a 2-second timeout.
3. Run 3 Promises (two succeeding, one failing) through `Promise.allSettled` and print only the fulfilled values.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

delay(500, "Ready!").then((msg) => console.log(msg));
```

`setTimeout` passes `value` to `resolve` once `ms` milliseconds elapse.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const timeout = (ms) =>
  new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
  });

Promise.race([fetchData(), timeout(2000)])
  .then((data) => console.log("Loaded:", data))
  .catch((err) => console.error(err.message));
```

Whichever Promise settles first wins `Promise.race`. If `fetchData()` takes longer than 2 seconds, `timeout(2000)` rejects first.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const tasks = [
  Promise.resolve("Book 1"),
  Promise.reject(new Error("Network glitch")),
  Promise.resolve("Book 3"),
];

const results = await Promise.allSettled(tasks);
const values = results
  .filter((r) => r.status === "fulfilled")
  .map((r) => r.value);

console.log(values); // ["Book 1", "Book 3"]
```

Unlike `Promise.all`, `Promise.allSettled` never short-circuits when one Promise rejects.

</details>
