---
title: "07. Middleware & CORS Architecture"
order: 7
readTime: "5 min"
level: "Intermediate"
---

# Middleware & CORS Architecture

Why does your API work flawlessly in `curl` and Postman, yet fail instantly in Chrome with a red `CORS policy` error after an invisible `OPTIONS` request?

## The Mental Model: Security Checkpoints on a Conveyor Belt

Middleware is an ordered pipeline of checkpoints wrapping every request. Each function can inspect or enrich `req`, short-circuit early with an error response, or call `next()` to pass control downstream—and listen on `res.on("finish")` to measure total latency on the way out.

## Request IDs & Timing Middleware

Attaching a unique `requestId` and recording start-to-finish latency at the very top of the pipeline gives every downstream log line a shared trace ID:

```javascript
import crypto from "node:crypto";

export function requestContext(req, res, next) {
  const startNs = process.hrtime.bigint();
  req.id = req.headers["x-request-id"]?.toString() || `req_${crypto.randomUUID()}`;
  res.setHeader("X-Request-Id", req.id);

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    console.log(
      JSON.stringify({
        requestId: req.id,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      })
    );
  });

  next();
}
```

Order matters enormously:

| Position | Middleware | Why Here? |
| :--- | :--- | :--- |
| 1 | `requestContext` | Assigns `req.id` and starts the timer before anything can fail |
| 2 | `cors(...)` | Replies to `OPTIONS` preflight before auth blocks it |
| 3 | `express.json()` | Parses body once for downstream validators |
| 4 | `rateLimiter` / `auth` | Rejects abusive or unauthenticated calls early |
| 5 | Routes -> `notFound` -> `errorHandler` | Business logic and centralized error formatting |

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Request Middleware Onion Pipeline",
  "caption": "Each middleware wraps the next like concentric rings: requestContext starts the timer outside, CORS handles preflight before auth, and errors bubble back out.",
  "items": [
    { "label": "1. requestContext", "sub": "req.id + latency", "tone": "default" },
    { "label": "2. cors()", "sub": "OPTIONS preflight", "tone": "amber" },
    { "label": "3. express.json()", "sub": "parse + size cap", "tone": "default" },
    { "label": "4. rateLimit & auth", "sub": "429 / 401 guards", "tone": "accent" },
    { "label": "5. Core Routes", "sub": "RFC 9457", "tone": "emerald" }
  ]
}
```

## Demystifying CORS & Preflight (`OPTIONS`)

**CORS (Cross-Origin Resource Sharing)** is enforced by **browsers**, not servers (`curl` ignores it). When `https://app.example.com` sends JSON (`Content-Type: application/json`) or an `Authorization` header to `https://api.example.com`, the browser first fires a **preflight `OPTIONS`** request without credentials to ask permission:

```javascript
import cors from "cors";

const ALLOWED_ORIGINS = new Set([
  "https://app.example.com",
  "http://localhost:3000",
]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (no Origin header) or explicitly whitelisted origins
      if (!origin || ALLOWED_ORIGINS.has(origin)) return callback(null, true);
      callback(new Error("CORS origin denied"));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    credentials: true, // Required when sending cookies
    maxAge: 600,       // Cache preflight for 10 minutes
  })
);
```

## Watch Out: `origin: "*"` With `credentials: true`

Browsers strictly forbid `Access-Control-Allow-Origin: *` whenever `Access-Control-Allow-Credentials: true` is set—and dynamically reflecting `req.headers.origin` back without checking an allowlist lets *any* malicious website make authenticated requests as your logged-in users. Always check against an explicit `Set` of trusted origins.

## Key Takeaways

- **Middleware order is correctness**: Place `requestContext` first, `cors()` before authentication, `express.json()` before routes, and `errorHandler` last.
- **Correlate every log with `X-Request-Id`**: Assigning a UUID on entry and measuring duration on `res.on("finish")` gives full request tracing.
- **CORS is a browser policy**: Browsers send an unauthenticated `OPTIONS` preflight before cross-origin JSON or `Authorization` requests.
- **Always validate origins against an allowlist**: Never combine `credentials: true` with wildcard `*` or blind `req.headers.origin` reflection.

## Related Chapters

- [01. How HTTP & Backends Work](/book/rest-apis/01-http-web-foundations)
- [16. API Security & OWASP Top 10](/book/rest-apis/16-api-security-owasp)
- [Fetch API & CORS (JavaScript)](/book/javascript/http-fetch-cors)

## Practice

1. Write a middleware chain of three functions and log the order in which each starts and finishes.
2. Explain why placing `authMiddleware` *above* `cors()` breaks browser `POST` requests with `Authorization` headers.
3. Simulate a CORS preflight using `curl -i -X OPTIONS -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: POST" http://localhost:4000/v1/bookmarks` and inspect the returned headers.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const logLayer = (name) => (req, res, next) => {
  console.log(`-> enter ${name}`);
  res.on("finish", () => console.log(`<- exit ${name}`));
  next();
};

app.use(logLayer("1-context"), logLayer("2-cors"), logLayer("3-auth"));
```

Execution enters `1-context -> 2-cors -> 3-auth -> route` and finishes in reverse/listener order when `res.json()` completes.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Browsers intentionally omit `Authorization` headers and cookies from `OPTIONS` preflight requests. If `authMiddleware` runs before `cors()`, it rejects the `OPTIONS` preflight with `401 Unauthorized` without CORS headers—causing the browser to block the real `POST` request before it is ever sent.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

When `http://localhost:3000` is in `ALLOWED_ORIGINS`, the response includes:

- `HTTP/1.1 204 No Content`
- `Access-Control-Allow-Origin: http://localhost:3000`
- `Access-Control-Allow-Methods: GET,POST,PATCH,DELETE,OPTIONS`
- `Access-Control-Allow-Headers: Content-Type,Authorization,X-Request-Id`
- `Access-Control-Allow-Credentials: true`
- `Access-Control-Max-Age: 600`

</details>
