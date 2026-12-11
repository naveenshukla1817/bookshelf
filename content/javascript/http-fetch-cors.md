---
title: "15. HTTP, Fetch & CORS"
order: 15
readTime: "11 min"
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

## Practice

1. Inspect the Network tab in DevTools during a `POST` request with `Content-Type: application/json` to observe the preflight `OPTIONS` request and response headers.
2. Wrap `fetch()` with `AbortSignal.timeout(2000)` and handle `TimeoutError` cleanly in the UI.
3. Modify `fetchWithRetry` to add random **jitter** (`+ Math.random() * 100`) to the backoff delay so simultaneous clients don't slam a recovering server together.
