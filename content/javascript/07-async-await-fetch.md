---
title: "14. Async/Await & Fetch API"
order: 14
readTime: "5 min"
level: "Intermediate"
---

# Async/Await & Fetch API

Why does `fetch("https://api.example.com/missing")` **NOT** enter your `catch (err)` block when the server responds with `404 Not Found`—and how can sequential `await` calls secretly double your page load time?

## The Mental Model: Synchronous-Looking Code Over Non-Blocking Promises

`async`/`await` is clean syntax over Promises. Calling `await` pauses only the surrounding `async` function—keeping the UI responsive while data travels over the network.

```diagram
{
  "type": "graph",
  "title": "Promise State Machine (Pending -> Fulfilled / Rejected)",
  "caption": "A Promise begins pending and transitions irreversibly to either Fulfilled (await resumes with data) or Rejected (jumps to catch), before finally() runs.",
  "nodes": [
    { "id": "pending", "label": "Pending", "x": 260, "y": 36, "tone": "amber" },
    { "id": "fulfilled", "label": "Fulfilled", "x": 180, "y": 136, "tone": "emerald" },
    { "id": "rejected", "label": "Rejected", "x": 340, "y": 136, "tone": "rose" },
    { "id": "settled", "label": "finally()", "x": 260, "y": 236, "tone": "accent" }
  ],
  "edges": [
    { "from": "pending", "to": "fulfilled", "directed": true, "label": "res", "tone": "accent" },
    { "from": "pending", "to": "rejected", "directed": true, "label": "err", "tone": "amber" },
    { "from": "fulfilled", "to": "settled", "directed": true, "tone": "default" },
    { "from": "rejected", "to": "settled", "directed": true, "tone": "default" }
  ],
  "badges": [
    { "label": "fetch() in flight", "x": 420, "y": 36, "tone": "amber" },
    { "label": "res.ok -> json()", "x": 62, "y": 136, "tone": "emerald" },
    { "label": "catch(err)", "x": 455, "y": 136, "tone": "rose" }
  ]
}
```

```javascript
async function fetchBook(slug) {
  try {
    const response = await fetch(`/api/books/${encodeURIComponent(slug)}`);
    // CRITICAL: fetch() only rejects on network failure, NOT HTTP 404/500!
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} (${response.statusText})`);
    }
    return await response.json();
  } catch (err) {
    console.error("Load failed:", err.message);
    return null;
  }
}
```

## Avoiding the Sequential `await` Waterfall

```javascript
// SLOW (waits 300ms + 300ms = 600ms):
const user = await fetch("/api/user").then((r) => r.json());
const books = await fetch("/api/books").then((r) => r.json());

// FAST (fires both at the exact same instant -> 300ms total!):
const [userRes, booksRes] = await Promise.all([
  fetch("/api/user"),
  fetch("/api/books"),
]);
```

## Sending JSON & Cancelling Stale Requests

```javascript
const controller = new AbortController();
setTimeout(() => controller.abort(), 3000);  // auto-cancel after 3s

async function createNote(title) {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
    signal: controller.signal,
  });
  if (!res.ok) throw new Error(`Failed: ${res.status}`);
  return res.json();
}
```

## Watch Out: Missing `await` in `forEach`

`items.forEach(async (item) => { await save(item); })` does **not** wait! `forEach` fires every callback simultaneously and returns immediately. Use a regular `for (const item of items)` loop for sequential awaits, or `Promise.all(items.map(...))` for parallel awaits.

## Key Takeaways

- `fetch()` only rejects on network or abort errors—always inspect `response.ok` and throw explicitly for HTTP `4xx`/`5xx` status codes.
- Run independent requests concurrently with `Promise.all([...])` instead of awaiting them sequentially in a waterfall.
- Pass an `AbortController`'s `signal` to `fetch()` so stale requests (like rapid search typing) can be cancelled cleanly.
- Never use `async` callbacks inside `.forEach()`; use `for...of` for sequential awaits or `Promise.all(items.map(...))` for parallel awaits.

## Related Chapters

- [Asynchronous JS & Promises](/book/javascript/06-async-promises)
- [HTTP, Fetch & CORS](/book/javascript/http-fetch-cors)
- [TypeScript Async Typed Fetch](/book/typescript/16-async-typed-fetch)

## Practice

1. Write `fetchJson(url)` that checks `response.ok`, throws a helpful error with the status code, and parses JSON.
2. Refactor two back-to-back independent `await fetch(...)` calls to run in parallel using `Promise.all`.
3. Add an `AbortController` to a live search handler so typing a new query cancels any previous in-flight fetch.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: HTTP ${response.status} (${response.statusText})`);
  }
  return response.json();
}
```

Checking `response.ok` catches `404` and `500` responses before attempting `response.json()`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const [userRes, booksRes] = await Promise.all([
  fetch("/api/user"),
  fetch("/api/books"),
]);

if (!userRes.ok || !booksRes.ok) {
  throw new Error("Failed loading dashboard data");
}

const [user, books] = await Promise.all([userRes.json(), booksRes.json()]);
```

Both network requests leave at the same time, cutting total latency from the sum of both to the slower of the two.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
let activeController;

async function onSearchInput(query) {
  activeController?.abort();
  activeController = new AbortController();

  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
      signal: activeController.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const results = await res.json();
    console.log(results);
  } catch (err) {
    if (err.name === "AbortError") return; // expected when user types again
    console.error("Search failed:", err);
  }
}
```

Aborting the previous controller prevents out-of-order responses from overwriting newer results.

</details>
