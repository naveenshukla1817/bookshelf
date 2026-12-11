---
title: "17. Automated Integration Testing"
order: 17
readTime: "10 min"
level: "Advanced"
---

# Automated Integration Testing

Why do suites with 200 mocked unit tests still ship broken SQL queries, misconfigured auth middleware, and `500` errors to production?

## The Mental Model: Test the Whole Pipeline, Mock Only the Outside World

Unit tests verify isolated functions, but an API's real bugs live in the **wiring**: Zod schemas, auth middleware, SQL constraints, and status codes. **Integration tests** send real HTTP requests through `createApp()` against an isolated test database, while mocking *only* external third-party APIs (Stripe, SendGrid) at the HTTP boundary.

## Testing Real HTTP Endpoints With Vitest + Supertest

Because `createApp()` does not call `.listen()`, **Supertest** binds an ephemeral port automatically and cleans up after each request:

```javascript
// tests/bookmarks.test.js
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { pool } from "../src/db/pool.js";

const app = createApp();

beforeEach(async () => {
  await pool.query("TRUNCATE bookmarks, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("POST /v1/bookmarks", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await request(app)
      .post("/v1/bookmarks")
      .send({ url: "https://nodejs.org", title: "Node" });

    expect(res.status).toBe(401);
  });

  it("creates a bookmark and enforces ownership on DELETE", async () => {
    const tokenA = await registerAndLogin(app, "alice@example.com");
    const tokenB = await registerAndLogin(app, "bob@example.com");

    const createRes = await request(app)
      .post("/v1/bookmarks")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ url: "https://nodejs.org", title: "Node" });

    expect(createRes.status).toBe(201);
    const id = createRes.body.data.id;

    // Bob must NOT be able to delete Alice's bookmark (IDOR regression test!)
    const idorRes = await request(app)
      .delete(`/v1/bookmarks/${id}`)
      .set("Authorization", `Bearer ${tokenB}`);

    expect([403, 404]).toContain(idorRes.status);
  });
});
```

## Mocking Third-Party APIs With `msw` or `nock`

Never call real Stripe or Slack URLs in CI. Use **Mock Service Worker (`msw`)** or `nock` to intercept outbound HTTP calls at the network layer so your real `fetch` serialization and error handling still execute.

| Test Layer | Database | External APIs | Speed | What It Catches |
| :--- | :--- | :--- | :--- | :--- |
| **Unit** | Mocked | Mocked | <1 ms | Pure math, parsers, validators |
| **Integration** | Real (test DB / SQLite / Testcontainers) | Mocked (`msw`) | ~10–30 ms | SQL typos, auth, CORS, IDOR, Zod contracts |

## Watch Out: Shared Mutable State & Missing Negative Tests

Tests that depend on a seed record created by an *earlier* `it()` block fail randomly when run in parallel or individually. Reset tables in `beforeEach` (or wrap each test in a rolled-back transaction), and always write negative tests for `401`, `403`/IDOR, `409` duplicates, and `422` validation failures.

## Practice

1. Write integration tests covering `201 Created`, `422` invalid URL, and `409` duplicate URL on `POST /v1/bookmarks`.
2. Add an `afterAll` hook closing your database pool and verify Vitest exits cleanly with zero hanging handles.
3. Mock an outbound `https://api.stripe.com/v1/charges` call returning `503` using `msw` or `vi.stubGlobal("fetch", ...)` and assert your endpoint handles it gracefully.
