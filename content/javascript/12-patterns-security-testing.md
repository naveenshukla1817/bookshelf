---
title: "24. Performance, Security & Testing"
order: 24
readTime: "11 min"
level: "Advanced"
---

# Performance, Security & Testing

Why can firing an API search on every single keystroke crash your backend—and how do debounce, XSS sanitization, and isolated unit tests turn fragile scripts into production software?

## The Mental Model: Protect the Main Thread, the User, and Your Logic

1. **Performance**: Don't run expensive work 60 times a second (`debounce` / `throttle`).
2. **Security**: Never trust strings from URLs, storage, or user inputs (`XSS` prevention).
3. **Reliability**: Keep business logic pure so fast unit tests verify edge cases automatically.

## Debounce & Throttle

- **Debounce**: Waits until the user stops typing for `delay` ms (perfect for search bars & auto-save).
- **Throttle**: Runs at most once every `interval` ms (perfect for scroll/resize handlers).

```javascript
function debounce(fn, delay = 250) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

const searchBooks = debounce((query) => {
  console.log("Fetching results for:", query);
}, 300);
```

## Defending Against XSS & Malicious URLs

```javascript
// Safe text insertion:
const title = document.createElement("h3");
title.textContent = untrustedInput;

// Safe link validation (blocks javascript:alert(1) URLs!):
function isSafeHttpUrl(raw) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
```

## Writing Fast Unit Tests With `node:test` & `node:assert`

Node.js ships a zero-dependency built-in test runner (`node --test`)!

```javascript
// math.js
export function clamp(val, min, max) {
  if (min > max) throw new RangeError("min cannot exceed max");
  return Math.min(max, Math.max(min, val));
}

// math.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { clamp } from "./math.js";

test("clamp bounds values properly", () => {
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.throws(() => clamp(5, 10, 0), RangeError);
});
```

## Watch Out: Testing Coupling & `eval()`

Never execute dynamic strings with `eval()` or `new Function()`. And separate DOM reading/writing from pure calculations so your tests run in milliseconds without launching a browser!

## Practice

1. Implement `throttle(fn, limitMs)` and verify rapid consecutive calls only invoke `fn` once per window.
2. Write `isSafeHttpUrl` tests using `node:test` and `node:assert/strict` covering `https://`, `javascript:alert(1)`, and invalid strings.
3. Audit a small DOM widget to ensure zero `innerHTML` calls touch user-provided strings.
