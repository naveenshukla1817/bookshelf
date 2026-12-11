---
title: "25. Testing & Security Deep Dive"
order: 25
readTime: "12 min"
level: "Advanced"
---

# Testing & Security Deep Dive

Why can `JSON.parse(userInput)` containing `"__proto__"` poison every plain object in your Node.js server—and how do mocking, Content Security Policy (CSP), and CSRF defenses protect real production apps?

## The Mental Model: Verify Behavior in Isolation, Defend Every Trust Boundary

Tests verify that your functions behave reliably even as code evolves; security assumes **every external input, third-party package, and cross-site request is hostile** until validated.

## Unit Testing & Mocking with Vitest / Jest

Modern test runners like **Vitest** (and Jest) let you test pure logic fast and stub out network or clock dependencies with `vi.fn()` and `vi.spyOn()`:

```javascript
import { describe, it, expect, vi } from "vitest";
import { loadBookTitle } from "./books.js";

describe("loadBookTitle", () => {
  it("fetches and formats title without hitting real network", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ title: "js mastery" }),
    });

    const result = await loadBookTitle(42);
    expect(result).toBe("JS MASTERY");
    expect(fetchSpy).toHaveBeenCalledWith("/api/books/42");

    fetchSpy.mockRestore(); // always restore spies!
  });
});
```

## Production Web Security: CSP, CSRF, Prototype Pollution & `npm audit`

| Threat | How It Attacks | Primary Defense |
| :--- | :--- | :--- |
| **XSS** | Injects malicious `<script>` into DOM | `textContent` + strict **CSP** header (`script-src 'self'`) |
| **CSRF** | Tricks victim's browser into sending cookies to your API | `SameSite=Lax`/`Strict` cookies + CSRF tokens |
| **Prototype Pollution** | Merges `"__proto__"` keys onto `Object.prototype` | Block `__proto__`/`constructor` keys; use `Map` or `Object.create(null)` |
| **Supply Chain** | Compromised npm dependency | Commit lockfile + run `npm audit` in CI |

**Content Security Policy (CSP)** tells the browser which script origins are permitted—stopping inline injected scripts even if an XSS bug slips through:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none';
```

Never merge untrusted objects recursively without filtering dangerous keys:

```javascript
function safeMerge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    target[key] = value;
  }
  return target;
}
```

And regularly audit your dependencies in the terminal with `npm audit` (and `npm audit fix` carefully after reviewing breaking changes).

## Watch Out: Testing Implementation Details & Leaving Mock Spies Active

If a test breaks whenever you rename an internal helper even though output didn't change, your test is coupled to implementation details. Also, always call `vi.restoreAllMocks()` in `afterEach()` so one test's fake `fetch` doesn't leak into the next test!

## Practice

1. Write a Vitest unit test for a `retryFetch` helper using `vi.fn()` to simulate two `500` errors followed by a `200 OK` success.
2. Add a `safeAssign` test verifying that merging `JSON.parse('{"__proto__":{"isAdmin":true}}')` does **not** add `isAdmin` to `{}`.
3. Run `npm audit` on a project directory and inspect how severity levels (`moderate`, `high`, `critical`) and remediation paths are reported.
