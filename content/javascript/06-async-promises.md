---
title: "13. Asynchronous JS & Promises"
order: 13
readTime: "10 min"
level: "Intermediate"
---

# Asynchronous JS & Promises

If `setTimeout(fn, 0)` has a delay of **zero** milliseconds, why does a `Promise.resolve().then(...)` STILL beat it and print first?!

## The Mental Model: One Chef, Two Order Tickets (Microtasks vs. Macrotasks)

JavaScript runs on **one main thread**. Synchronous code runs straight through the Call Stack first. When it finishes, the **Event Loop** empties the entire **Microtask Queue** (Promises) *before* picking up a single item from the **Macrotask Queue** (`setTimeout`, DOM events).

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

## Practice

1. Write `delay(ms, value)` returning a Promise that resolves to `value` after `ms` milliseconds.
2. Combine `Promise.race([fetchData(), timeout(2000)])` to enforce a 2-second timeout.
3. Run 3 Promises (two succeeding, one failing) through `Promise.allSettled` and print only the fulfilled values.
