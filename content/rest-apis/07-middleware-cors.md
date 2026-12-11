---
title: "07. Middleware & CORS Architecture"
order: 7
readTime: "9 min"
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

## Practice

1. Write a middleware chain of three functions and log the order in which each starts and finishes.
2. Explain why placing `authMiddleware` *above* `cors()` breaks browser `POST` requests with `Authorization` headers.
3. Simulate a CORS preflight using `curl -i -X OPTIONS -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: POST" http://localhost:4000/v1/bookmarks` and inspect the returned headers.
