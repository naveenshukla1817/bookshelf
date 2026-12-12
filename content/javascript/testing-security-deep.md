---
title: "25. Testing & Security Deep Dive"
order: 25
readTime: "5 min"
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

## Key Takeaways

- Mock external I/O (`vi.spyOn(globalThis, "fetch")`) to keep unit tests deterministic, and call `vi.restoreAllMocks()` in `afterEach()` so mocks never leak across tests.
- Layer defenses at every boundary: `.textContent` + strict **CSP** against XSS, `SameSite` cookies + CSRF tokens against cross-site forgery.
- Guard object merges against `__proto__`, `constructor`, and `prototype` keys (or use `Map` / `Object.create(null)`) to stop prototype pollution.
- Commit lockfiles and run `npm audit` regularly to catch vulnerable dependencies early.

## Related Chapters

- [Performance, Security & Testing](/book/javascript/12-patterns-security-testing)
- [HTTP, Fetch & CORS](/book/javascript/http-fetch-cors)
- [Prototypes, Classes & this](/book/javascript/10-oop-prototypes-classes)

## Practice

1. Write a Vitest unit test for a `retryFetch` helper using `vi.fn()` to simulate two `500` errors followed by a `200 OK` success.
2. Add a `safeAssign` test verifying that merging `JSON.parse('{"__proto__":{"isAdmin":true}}')` does **not** add `isAdmin` to `{}`.
3. Run `npm audit` on a project directory and inspect how severity levels (`moderate`, `high`, `critical`) and remediation paths are reported.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
import { it, expect, vi } from "vitest";

it("retries 500 responses and succeeds on 3rd attempt", async () => {
  const fakeFetch = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true }) });

  const data = await retryFetch("/api/data", fakeFetch);
  expect(data).toEqual({ ok: true });
  expect(fakeFetch).toHaveBeenCalledTimes(3);
});
```

Chaining `.mockResolvedValueOnce()` lets you deterministically test retry loops without a real server.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
import { it, expect } from "vitest";

function safeAssign(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
    target[k] = v;
  }
  return target;
}

it("blocks prototype pollution from __proto__ JSON keys", () => {
  const payload = JSON.parse('{"__proto__":{"isAdmin":true},"role":"user"}');
  const out = safeAssign({}, payload);

  expect(out.role).toBe("user");
  expect({}.isAdmin).toBeUndefined();
});
```

`JSON.parse` creates a literal `"__proto__"` own property, so filtering dangerous keys protects `Object.prototype`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Run `npm audit` in a project with a `package-lock.json`:

```bash
npm audit
```

The report groups advisories by severity (`low`, `moderate`, `high`, `critical`), shows the dependency chain (`via ...`) introducing the vulnerability, and indicates whether `npm audit fix` (non-breaking) or a major upgrade is needed.

</details>
