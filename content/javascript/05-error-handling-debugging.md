---
title: "12. Error Handling & Debugging"
order: 12
readTime: "4 min"
level: "Intermediate"
---

# Error Handling & Debugging

Why does one malformed JSON string inside `localStorage` crash an entire web app on startup—and how do senior developers isolate and trace bugs in 30 seconds instead of guessing with `console.log("here")`?

## The Mental Model: Contain Failures at the Edges

Runtime surprises (corrupt storage, failed network calls, missing fields) shouldn't blow up the entire UI. Wrap risky operations in `try / catch`, throw descriptive `Error` subclasses for invalid states, and use DevTools breakpoints to inspect live execution.

## `try / catch / finally` & Custom Errors

```javascript
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function parseProgress(raw) {
  try {
    const data = JSON.parse(raw);
    if (typeof data !== "object" || data === null) {
      throw new ValidationError("Progress must be a JSON object");
    }
    return data;
  } catch (err) {
    if (err instanceof ValidationError) {
      console.warn(err.message);
    } else {
      console.error("Corrupt JSON:", err);
    }
    return {};
  }
}
```

## High-Signal Debugging Techniques

- `console.table(arrayOfObjects)`: Inspect lists in a clean spreadsheet-like table.
- `console.time("search")` / `console.timeEnd("search")`: Measure exact milliseconds spent in a block.
- `debugger;` statement (or DevTools line breakpoints): Freeze execution mid-flight and hover variables to inspect values and call stacks!

## Watch Out: Swallowing Errors Silently (`catch {}`)

Leaving an empty `catch (e) {}` with zero logging or fallback hides real bugs and makes debugging a nightmare. At minimum, log context (`console.error("Load failed:", err)`) or return a well-defined fallback.

## Key Takeaways

- Contain runtime failures at I/O boundaries (`JSON.parse`, `localStorage`, network calls) with `try / catch` and return well-defined fallbacks.
- Extend `Error` with custom subclasses (like `ValidationError`) so `catch` blocks can distinguish domain errors with `instanceof`.
- Use DevTools breakpoints, `debugger;`, `console.table()`, and `console.time()` instead of blind `console.log` guessing.
- Never swallow errors silently in an empty `catch {}` block without logging or intentional recovery.

## Related Chapters

- [Async/Await & Fetch API](/book/javascript/07-async-await-fetch)
- [Browser Storage & Web APIs](/book/javascript/09-browser-storage-apis)
- [Performance, Security & Testing](/book/javascript/12-patterns-security-testing)

## Practice

1. Create a `NotFoundError` subclass of `Error` and throw it when searching an array finds no match.
2. Wrap `JSON.parse` in a `safeParse(str, fallback)` helper and test it on both valid JSON and broken text.
3. Pause a loop in browser DevTools using a conditional breakpoint (`i === 5`) and inspect the Call Stack panel.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
  }
}

function findBookById(books, id) {
  const match = books.find((b) => b.id === id);
  if (!match) {
    throw new NotFoundError(`No book found with id ${id}`);
  }
  return match;
}
```

Setting `this.name` makes stack traces and `err instanceof NotFoundError` checks clear.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
function safeParse(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch (err) {
    console.warn("Invalid JSON input:", err.message);
    return fallback;
  }
}

console.log(safeParse('{"ok":true}', {})); // { ok: true }
console.log(safeParse("{broken", {}));     // {}
```

`safeParse` keeps malformed input from crashing startup while still surfacing a warning for debugging.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In DevTools **Sources** (Chrome/Edge) or **Debugger** (Firefox):
1. Open the script and right-click the line number inside your loop -> **Add conditional breakpoint...**
2. Enter `i === 5` and press Enter.
3. Run the code; execution freezes only on iteration `5`, letting you inspect local variables in **Scope** and trace callers in the **Call Stack** panel.

</details>
