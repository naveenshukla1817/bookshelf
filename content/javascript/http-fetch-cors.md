---
title: "15. HTTP, Fetch & CORS"
order: 15
readTime: "6 min"
level: "Intermediate"
---

# HTTP, Fetch & CORS

Why does an API endpoint work effortlessly in `curl` or Postman yet suddenly get blocked in the browser with a red `CORS policy` error—and why can sending cookies cross-origin still fail even when `Access-Control-Allow-Origin: *` is set?

## The Mental Model: The Browser Is a Bodyguard Between Origins

An **origin** is `scheme + host + port` (e.g., `https://app.site:443`). To prevent malicious websites from silently reading your bank or email data using your browser cookies, browsers enforce the **Same-Origin Policy**. **CORS** (Cross-Origin Resource Sharing) is simply the server explicitly telling the browser—via HTTP response headers—which outside origins are allowed to read its responses.

## Request/Response Headers, REST Conventions & `credentials`

REST APIs organize resources cleanly around HTTP verbs and status codes:

| Verb | Meaning | Typical Success Code |
| :--- | :--- | :--- |
| `GET` | Read resource(s) | `200 OK` |
| `POST` | Create new resource | `201 Created` |
| `PATCH` / `PUT` | Update partial / full resource | `200 OK` or `204 No Content` |
| `DELETE` | Remove resource | `204 No Content` |

When sending JSON or bearer tokens, pass `headers`, and when you need cross-origin cookies attached, set `credentials: "include"`:

```javascript
const response = await fetch("https://api.example.com/books", {
  method: "POST",
  credentials: "include", // sends cookies cross-origin (requires exact Origin, NOT *!)
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  body: JSON.stringify({ title: "Clean JS", rating: 5 }),
});

console.log("Rate limit left:", response.headers.get("X-RateLimit-Remaining"));
```

Note that requests with custom headers (like `Authorization`) or `Content-Type: application/json` trigger a browser **preflight `OPTIONS` request** before the real request is sent.

```diagram
{
  "type": "flow",
  "title": "Browser Fetch & CORS Preflight Flow",
  "caption": "Non-simple cross-origin requests send an automatic OPTIONS preflight; the browser only sends the real POST and exposes its body if Access-Control-Allow-Origin matches.",
  "nodes": [
    { "label": "JS fetch(POST)", "sub": "JSON + Auth header", "tone": "default" },
    { "label": "OPTIONS Preflight", "sub": "Browser asks server", "tone": "amber" },
    { "label": "CORS Headers OK?", "sub": "Origin & Methods OK", "tone": "accent" },
    { "label": "Send Real POST", "sub": "Attach JSON body", "tone": "emerald" },
    { "label": "Server Response", "sub": "201 + CORS headers", "tone": "default" },
    { "label": "Promise Resolves", "sub": "res.json() readable", "tone": "emerald" }
  ],
  "edges": ["cross-origin", "checks", "allowed", "returns", "unblocked"]
}
```

## Resilient Fetch: Timeouts & Exponential Backoff Retries

`fetch()` has **no default timeout**—a hung server can leave a Promise pending forever. Combine **`AbortSignal.timeout()`** with exponential backoff retries for transient `5xx` or network failures (never blindly retry `400` or `404`!):

```javascript
async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(5000), // abort if server stalls > 5s
      });
      if (res.ok) return res.json();
      if (res.status < 500) throw new Error(`Client error ${res.status}`);
    } catch (err) {
      if (attempt === retries) throw err;
      const delayMs = 300 * 2 ** attempt; // 300ms, 600ms, 1200ms
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}
```

## Watch Out: Wildcard `*` + `credentials: "include"`

If a server sets `Access-Control-Allow-Origin: *` while your `fetch()` specifies `credentials: "include"`, the browser **rejects the response**! Authenticated cross-origin APIs must return the exact origin (e.g., `Access-Control-Allow-Origin: https://app.example.com`) alongside `Access-Control-Allow-Credentials: true`.

## Key Takeaways

- Browsers enforce the **Same-Origin Policy** (`scheme + host + port`); CORS response headers tell the browser which external origins may read responses.
- Non-simple requests (e.g., `Content-Type: application/json` or `Authorization`) trigger a preflight `OPTIONS` check before the real request runs.
- Combine `AbortSignal.timeout()` with exponential backoff retries for transient `5xx` errors, never retrying `4xx` client mistakes.
- Using `credentials: "include"` requires an exact `Access-Control-Allow-Origin` header and `Access-Control-Allow-Credentials: true`—never wildcard `*`.

## Related Chapters

- [Async/Await & Fetch API](/book/javascript/07-async-await-fetch)
- [HTTP & Web Foundations](/book/rest-apis/01-http-web-foundations)
- [Middleware & CORS](/book/rest-apis/07-middleware-cors)

## Practice

1. Inspect the Network tab in DevTools during a `POST` request with `Content-Type: application/json` to observe the preflight `OPTIONS` request and response headers.
2. Wrap `fetch()` with `AbortSignal.timeout(2000)` and handle `TimeoutError` cleanly in the UI.
3. Modify `fetchWithRetry` to add random **jitter** (`+ Math.random() * 100`) to the backoff delay so simultaneous clients don't slam a recovering server together.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Open DevTools -> **Network** -> filter by **Fetch/XHR**, then trigger a cross-origin `POST` with `Content-Type: application/json`. You will see two entries for the same URL:

1. An **`OPTIONS`** request with `Access-Control-Request-Method: POST` and `Access-Control-Request-Headers: content-type`.
2. The actual **`POST`** request, which runs only if the `OPTIONS` response includes matching `Access-Control-Allow-Origin` and `Access-Control-Allow-Methods` headers.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const statusEl = document.querySelector("#status");

async function loadWithTimeout(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    statusEl.textContent =
      err.name === "TimeoutError"
        ? "Request timed out after 2s. Please try again."
        : "Could not load data.";
    return null;
  }
}
```

`AbortSignal.timeout(2000)` rejects with `DOMException` whose `.name` is `"TimeoutError"`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(5000) });
      if (res.ok) return res.json();
      if (res.status < 500) throw new Error(`Client error ${res.status}`);
    } catch (err) {
      if (attempt === retries) throw err;
      const jitter = Math.random() * 100;
      const delayMs = 300 * 2 ** attempt + jitter;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}
```

Adding random jitter spreads out retry bursts so recovering servers aren't hit by synchronized waves of clients.

</details>
