---
title: "14. Async/Await & Fetch API"
order: 14
readTime: "10 min"
level: "Intermediate"
---

# Async/Await & Fetch API

Why does `fetch("https://api.example.com/missing")` **NOT** enter your `catch (err)` block when the server responds with `404 Not Found`—and how can sequential `await` calls secretly double your page load time?

## The Mental Model: Synchronous-Looking Code Over Non-Blocking Promises

`async`/`await` is clean syntax over Promises. Calling `await` pauses only the surrounding `async` function—keeping the UI responsive while data travels over the network.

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

## Practice

1. Write `fetchJson(url)` that checks `response.ok`, throws a helpful error with the status code, and parses JSON.
2. Refactor two back-to-back independent `await fetch(...)` calls to run in parallel using `Promise.all`.
3. Add an `AbortController` to a live search handler so typing a new query cancels any previous in-flight fetch.
