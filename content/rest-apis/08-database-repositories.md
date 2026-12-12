---
title: "08. Database Persistence & Query Patterns"
order: 8
readTime: "5 min"
level: "Intermediate"
---

# Database Persistence & Query Patterns

Why can an endpoint that takes 4 milliseconds in local testing suddenly lock up your database for 8 seconds the moment 500 users open their dashboard?

## The Mental Model: A Shared Fleet of Trucks, Not New Roads Per Trip

Opening a fresh TCP + TLS + Postgres authentication connection per HTTP request takes 20–50 ms and exhausts database memory under load. A **connection pool** keeps a small, reusable fleet of open connections (`max: 10–20`) ready for queries to borrow and return in microseconds.

## Connection Pools & Parameterized Repositories

Never concatenate user input into SQL strings (`` `WHERE id = ${id}` ``)—always pass bound parameters (`$1`, `$2`) inside a dedicated repository module:

```javascript
// src/db/pool.js
import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 15,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 3_000,
});
```

```javascript
// src/repositories/bookmarks.repo.js
import { pool } from "../db/pool.js";

export async function findByUser(userId, limit = 20) {
  const { rows } = await pool.query(
    `SELECT id, url, title, created_at
     FROM bookmarks
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [userId, limit]
  );
  return rows;
}
```

## Transactions for Multi-Step Writes

Whenever two writes must succeed or fail together (e.g., inserting a bookmark and incrementing a tag counter), wrap them in `BEGIN` / `COMMIT` / `ROLLBACK` on a **single checked-out client**—never on `pool.query()` directly, which can run statements on different connections!

```javascript
export async function createBookmarkWithTags(userId, url, title, tagIds) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      "INSERT INTO bookmarks (user_id, url, title) VALUES ($1, $2, $3) RETURNING *",
      [userId, url, title]
    );
    const bookmark = rows[0];
    if (tagIds.length > 0) {
      await client.query(
        "INSERT INTO bookmark_tags (bookmark_id, tag_id) SELECT $1, UNNEST($2::uuid[])",
        [bookmark.id, tagIds]
      );
    }
    await client.query("COMMIT");
    return bookmark;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release(); // Always release back to the pool!
  }
}
```

## Fixing the N+1 Query Trap

The **N+1 trap** happens when you fetch `N` bookmarks in 1 query, then loop in JavaScript and run `N` separate queries for each bookmark's tags—turning 100 bookmarks into 101 round-trips.

```javascript
// BAD: 1 + N queries inside a loop
for (const bm of bookmarks) {
  bm.tags = await pool.query("SELECT tag FROM tags WHERE bookmark_id = $1", [bm.id]);
}

// GOOD: 2 queries total (or 1 JOIN / json_agg)
const ids = bookmarks.map((b) => b.id);
const { rows: tagRows } = await pool.query(
  "SELECT bookmark_id, name FROM bookmark_tags bt JOIN tags t ON t.id = bt.tag_id WHERE bookmark_id = ANY($1::uuid[])",
  [ids]
);
```

## Watch Out: Forgetting `client.release()`

If an error skips `client.release()` outside a `finally` block, each failed transaction permanently leaks one connection from your pool. After 15 errors, your entire API hangs waiting forever for `pool.connect()`.

## Key Takeaways

- **Reuse pooled connections**: A bounded `pg.Pool` eliminates 20–50 ms TCP/TLS/auth overhead per request and prevents database memory exhaustion.
- **Always parameterize queries**: Use bound placeholders (`$1`, `$2`) inside repository functions so user input can never alter SQL syntax.
- **Run transactions on one checked-out client**: Acquire `const client = await pool.connect()`, wrap `BEGIN`/`COMMIT`/`ROLLBACK` in `try/catch`, and call `client.release()` in `finally`.
- **Batch reads to avoid N+1 queries**: Replace per-row queries inside loops with `WHERE id = ANY($1::uuid[])` or SQL `JOIN`s.

## Related Chapters

- [03. RESTful Resource & Endpoint Design](/book/rest-apis/03-restful-resource-design)
- [SQL Joins: INNER & LEFT](/book/sql/09-joins-inner-left)
- [Transactions & ACID Guarantees (SQL)](/book/sql/16-transactions-acid)
- [SQL Injection & App Integration](/book/sql/19-sql-injection-app-integration)

## Practice

1. Convert a string-interpolated SQL `SELECT` query into a parameterized `$1, $2` repository function.
2. Refactor a loop that queries `SELECT * FROM comments WHERE post_id = $1` per post into a single `WHERE post_id = ANY($1)` query grouped in a `Map`.
3. Trace what happens if `BEGIN` runs on `pool.query()` instead of a dedicated `client = await pool.connect()`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
export async function findBookmarksByTag(userId, tag) {
  const { rows } = await pool.query(
    `SELECT id, url, title
     FROM bookmarks
     WHERE user_id = $1 AND tag = $2
     ORDER BY created_at DESC`,
    [userId, tag]
  );
  return rows;
}
```

The database driver sends the SQL template and `[userId, tag]` separately, neutralizing SQL injection even if `tag` contains quotes or semicolons.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const postIds = posts.map((p) => p.id);
const { rows: commentRows } = await pool.query(
  "SELECT id, post_id, body FROM comments WHERE post_id = ANY($1::uuid[])",
  [postIds]
);

const byPost = new Map();
for (const row of commentRows) {
  if (!byPost.has(row.post_id)) byPost.set(row.post_id, []);
  byPost.get(row.post_id).push(row);
}

const enriched = posts.map((p) => ({ ...p, comments: byPost.get(p.id) || [] }));
```

This reduces `1 + N` database round-trips down to `2` total queries.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Each `pool.query()` call checks out any arbitrary idle connection from the pool and immediately returns it. `BEGIN` may run on Connection #3, your `INSERT` on Connection #7 (outside any transaction!), and `COMMIT` on Connection #1—silently breaking atomicity and leaving Connection #3 stuck in an open transaction.

</details>
