---
title: "12. Error Handling & Debugging"
order: 12
readTime: "9 min"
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

## Practice

1. Create a `NotFoundError` subclass of `Error` and throw it when searching an array finds no match.
2. Wrap `JSON.parse` in a `safeParse(str, fallback)` helper and test it on both valid JSON and broken text.
3. Pause a loop in browser DevTools using a conditional breakpoint (`i === 5`) and inspect the Call Stack panel.
