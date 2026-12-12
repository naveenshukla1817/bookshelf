---
title: "20. Capstone: Production Bookmark & Auth API"
order: 20
readTime: "7 min"
level: "Advanced"
---

# Capstone: Production Bookmark & Auth API

How do all 19 chapters—validation, argon2, JWTs, IDOR protection, rate limiting, RFC 9457 errors, SQL persistence, and Supertest—fit together into one clean, production-ready backend?

## The Mental Model: Assembling the Full Request Lifecycle

Every request in a real backend travels the same disciplined path: **Security Headers -> Request ID & Timing Log -> Rate Limit -> AuthN (`401`) -> Zod Validation (`422`) -> Service + Ownership Repository (`403`/`404`) -> RFC 9457 Error Handler**. Let's wire a complete, testable Bookmark & Auth API in Node.js (PostgreSQL or SQLite).

## Step 1: Schema & Layered Project Layout

```text
src/
  app.js                  # Express wiring (helmet, cors, rate limit, routes, errorHandler)
  server.js               # Port bind + SIGTERM graceful shutdown
  db/pool.js              # Postgres/SQLite connection
  middleware/
    auth.js               # requireAuth (JWT HS256)
    validate.js           # Zod .strict() body/query validator
    errorHandler.js       # RFC 9457 application/problem+json
  routes/
    auth.routes.js        # POST /v1/auth/register, POST /v1/auth/login
    bookmarks.routes.js   # GET/POST/PATCH/DELETE /v1/bookmarks
tests/
  api.test.js             # Vitest + Supertest integration suite
```

## Step 2: Auth & Ownership-Safe Bookmark Routes

```javascript
// src/routes/bookmarks.routes.js
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { pool } from "../db/pool.js";
import { NotFoundError, ConflictError } from "../errors/AppError.js";

const BookmarkCreate = z
  .object({
    url: z.string().trim().url().max(2048),
    title: z.string().trim().min(1).max(120),
  })
  .strict();

export const bookmarksRouter = Router();
bookmarksRouter.use(requireAuth); // Every bookmark route requires valid JWT

bookmarksRouter.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const { rows } = await pool.query(
      `SELECT id, url, title, created_at
       FROM bookmarks
       WHERE user_id = $1
       ORDER BY created_at DESC LIMIT $2`,
      [req.user.sub, limit]
    );
    res.status(200).json({ data: rows });
  } catch (err) {
    next(err);
  }
});

bookmarksRouter.post("/", validateBody(BookmarkCreate), async (req, res, next) => {
  try {
    const { url, title } = req.validatedBody;
    const { rows } = await pool.query(
      `INSERT INTO bookmarks (user_id, url, title)
       VALUES ($1, $2, $3)
       RETURNING id, url, title, created_at`,
      [req.user.sub, url, title]
    );
    res.status(201).location(`/v1/bookmarks/${rows[0].id}`).json({ data: rows[0] });
  } catch (err) {
    if (err.code === "23505") return next(ConflictError("Bookmark URL already saved."));
    next(err);
  }
});

bookmarksRouter.delete("/:id", async (req, res, next) => {
  try {
    // Ownership predicate prevents IDOR!
    const { rowCount } = await pool.query(
      "DELETE FROM bookmarks WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.sub]
    );
    if (rowCount === 0) throw NotFoundError("Bookmark not found.");
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
```

## Step 3: Wiring `createApp()` With Rate Limiting & Health Checks

```javascript
// src/app.js
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { authRouter } from "./routes/auth.routes.js";
import { bookmarksRouter } from "./routes/bookmarks.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(express.json({ limit: "64kb" }));

  const authLimiter = rateLimit({ windowMs: 60_000, max: 10, standardHeaders: true });

  app.get("/healthz", (_req, res) => res.json({ status: "ok" }));
  app.use("/v1/auth", authLimiter, authRouter);
  app.use("/v1/bookmarks", bookmarksRouter);
  app.use((_req, res) => res.status(404).type("application/problem+json").json({ title: "Not Found", status: 404 }));
  app.use(errorHandler);
  return app;
}
```

## Watch Out: Shipping Without a Full End-to-End Smoke Suite

Even clean modules break if `errorHandler` is mounted *before* `bookmarksRouter` or `express.json()` is omitted. Before calling any backend "done", verify `register -> login -> create -> duplicate (409) -> invalid body (422) -> cross-user delete (404) -> rate limit (429)` in automated Vitest + Supertest checks.

## Key Takeaways

- **Assemble a disciplined pipeline**: Every request flows through `helmet`, body limits, rate limiting, `requireAuth`, strict Zod validation, ownership-scoped SQL, and RFC 9457 error handling.
- **Enforce ownership in SQL predicates**: Pairing `requireAuth` (`401`) with `WHERE id = $1 AND user_id = $2` guarantees IDOR isolation across users.
- **Keep `createApp()` decoupled from `.listen()`**: This enables both graceful `SIGTERM` shutdown in `server.js` and fast Supertest integration suites.
- **Ship with automated negative tests**: Verify `201`, `401`, `404` cross-user isolation, `409` duplicates, `422` validation errors, and `429` throttling before deploying.

## Related Chapters

- [09. Authentication: Sessions vs JWT](/book/rest-apis/09-authentication-sessions-jwt)
- [10. Authorization, RBAC & Stopping IDOR](/book/rest-apis/10-authorization-rbac-idor)
- [17. Automated Integration Testing](/book/rest-apis/17-automated-api-testing)
- [Capstone: Typed API Client (TypeScript)](/book/typescript/22-capstone-typed-api-client)

## Practice

1. Implement `POST /v1/auth/register` and `POST /v1/auth/login` using `argon2.hash` / `argon2.verify` and `signAccessToken`, returning `409` on duplicate email and `401` on bad credentials.
2. Add cursor-based pagination (`?cursor=&limit=`) and `PATCH /v1/bookmarks/:id` (with ownership check `AND user_id = $3`) to `bookmarksRouter`.
3. Write a 6-test Vitest + Supertest suite covering auth, validation (`422`), duplicate conflict (`409`), IDOR isolation, and `429` rate limiting on `/v1/auth/login`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
authRouter.post("/register", validateBody(AuthSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const hash = await argon2.hash(password, { type: argon2.argon2id });
    const { rows } = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, role",
      [email.toLowerCase(), hash]
    );
    res.status(201).json({ data: rows[0] });
  } catch (err) {
    if (err.code === "23505") return next(ConflictError("Email already registered."));
    next(err);
  }
});

authRouter.post("/login", validateBody(AuthSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const { rows } = await pool.query("SELECT id, role, password_hash FROM users WHERE email = $1", [email.toLowerCase()]);
    const user = rows[0];
    if (!user || !(await argon2.verify(user.password_hash, password))) {
      return res.status(401).type("application/problem+json").json({ title: "Invalid credentials", status: 401 });
    }
    res.status(200).json({ accessToken: signAccessToken(user) });
  } catch (err) {
    next(err);
  }
});
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
// Cursor pagination in GET /v1/bookmarks
const limit = Math.min(Number(req.query.limit) || 20, 100);
const cursor = req.query.cursor;
const { rows } = await pool.query(
  `SELECT id, url, title, created_at FROM bookmarks
   WHERE user_id = $1 AND ($2::uuid IS NULL OR id < $2::uuid)
   ORDER BY id DESC LIMIT $3`,
  [req.user.sub, cursor || null, limit + 1]
);
const hasMore = rows.length > limit;
const data = hasMore ? rows.slice(0, limit) : rows;
res.json({ data, nextCursor: hasMore ? data[data.length - 1].id : null, hasMore });

// Ownership-safe PATCH /v1/bookmarks/:id
const { rows: updated } = await pool.query(
  "UPDATE bookmarks SET title = COALESCE($1, title) WHERE id = $2 AND user_id = $3 RETURNING id, url, title",
  [req.validatedBody.title ?? null, req.params.id, req.user.sub]
);
if (!updated[0]) throw NotFoundError("Bookmark not found.");
res.json({ data: updated[0] });
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Structure your `tests/api.test.js` with 6 focused cases:
1. `POST /v1/auth/register` -> `201`, then repeat same email -> `409`.
2. `POST /v1/auth/login` with wrong password -> `401`; valid credentials -> `200` with `accessToken`.
3. `POST /v1/bookmarks` with `{"url": "invalid"}` -> `422`.
4. `POST /v1/bookmarks` twice with same URL -> `201` then `409`.
5. `DELETE /v1/bookmarks/:id` using User B's token -> `404` (IDOR blocked).
6. Loop 11 requests to `POST /v1/auth/login` -> 11th request asserts `expect(res.status).toBe(429)`.

</details>
