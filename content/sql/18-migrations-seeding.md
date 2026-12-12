---
title: "18. Schema Migrations & Safe Evolution"
order: 18
readTime: "4 min"
level: "Advanced"
---

# Schema Migrations & Safe Evolution

Why can a harmless-looking `ALTER TABLE` freeze every checkout on a production website for 10 minutes—and how do zero-downtime teams evolve live schemas safely?

## The Mental Model: Changing Tires While Driving

In development, you can drop and recreate tables freely. In production, a table holds millions of real customer rows while live web servers read and write every second. Schema changes must be **versioned in Git** (so every environment matches) and rolled out in **backward-compatible steps** so old and new application code can run side-by-side during deploys.

## Versioned Up/Down Migration Files

Tools like Flyway, Prisma, Atlas, Goose, or Alembic track applied scripts in a `schema_migrations` table so each change runs **once**, in strict order:

```sql
-- migrations/0004_add_orders_currency.up.sql
ALTER TABLE orders
ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_currency
ON orders (currency);
```

And its paired rollback script (for emergency reverts before data diverges):

```sql
-- migrations/0004_add_orders_currency.down.sql
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_currency;
ALTER TABLE orders DROP COLUMN IF EXISTS currency;
```

## The Expand-and-Contract Pattern (Zero-Downtime Renames)

Never run `ALTER TABLE users RENAME COLUMN name TO full_name;` directly on a live app! The moment it runs, currently running app instances crash with *"column name does not exist"*. Instead, use **Expand -> Migrate -> Contract**:

1. **Expand**: Add nullable `full_name` alongside `name`; update code to write **both** columns.
2. **Backfill**: Copy historical rows in small batches (`LIMIT 10000`) so you don't saturate disk I/O or lock the table.
3. **Switch & Contract**: Deploy code reading `full_name`, verify, then drop the old `name` column in a later deploy.

## Creating Indexes Without Blocking Writes

In PostgreSQL, a normal `CREATE INDEX` acquires a `SHARE` lock—blocking all `INSERT`/`UPDATE`/`DELETE` statements on that table until finished! Always use **`CONCURRENTLY`**:

```sql
-- Allows live reads AND writes to keep flowing while building the index
CREATE INDEX CONCURRENTLY idx_orders_created_at ON orders (created_at);
```

## Watch Out: Adding `NOT NULL` Constraints Without `NOT VALID`

In PostgreSQL, `ALTER TABLE orders ADD CONSTRAINT ... CHECK (...)` scans and locks the entire table immediately. Add constraints with `NOT VALID` first (instant metadata lock, enforces for new writes), then run `ALTER TABLE orders VALIDATE CONSTRAINT ...` (scans existing rows without blocking writes!).

## Key Takeaways

- Version every schema change in ordered migration files (`up` and `down`) tracked in a `schema_migrations` table.
- Use the **Expand -> Migrate -> Contract** pattern for breaking renames or splits so old and new application code run safely side-by-side during deploys.
- Always build production PostgreSQL indexes with `CREATE INDEX CONCURRENTLY` so live reads and writes aren't blocked.
- Use `ADD CONSTRAINT ... NOT VALID` followed by `VALIDATE CONSTRAINT` to enforce new rules on large tables without long table locks.

## Related Chapters

- [02. Creating Tables & Data Types](/book/sql/02-creating-tables-types)
- [15. Indexes & Query Performance](/book/sql/15-indexes-query-plans)
- [02. Init, Staging & Commits (Git)](/book/git/02-init-staging-commits)

## Practice

1. Write paired `0001_init.up.sql` and `0001_init.down.sql` migration files for a `users` and `sessions` schema.
2. Outline the exact 3-deploy **Expand-and-Contract** steps needed to safely split `customers.full_name` into `first_name` and `last_name` with zero downtime.
3. Explain why `CREATE INDEX CONCURRENTLY` cannot run inside a `BEGIN ... COMMIT` transaction block in PostgreSQL.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
-- 0001_init.up.sql
CREATE TABLE users (
    id         INTEGER PRIMARY KEY,
    email      TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id         TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);
```

```sql
-- 0001_init.down.sql
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;
```

Notice `down.sql` drops `sessions` before `users` because `sessions` holds a foreign key referencing `users`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

1. **Expand (Deploy 1)**: Add nullable `first_name` and `last_name` columns; deploy app code that dual-writes `full_name`, `first_name`, and `last_name` while still reading `full_name`.
2. **Backfill + Switch (Deploy 2)**: Backfill historical `first_name`/`last_name` rows in small batches (`LIMIT 5000`), then deploy app code reading `first_name`/`last_name` (falling back to `full_name` if needed).
3. **Contract (Deploy 3)**: Stop writing `full_name`, add `NOT NULL` constraints if desired, and run `ALTER TABLE customers DROP COLUMN full_name;`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`CREATE INDEX CONCURRENTLY` builds the index across multiple internal snapshots and waits for concurrent transactions to finish between phases so it never takes a write-blocking lock. Because a single `BEGIN ... COMMIT` transaction requires holding a single atomic snapshot until the end, running `CONCURRENTLY` inside a transaction block would deadlock against itself—so PostgreSQL forbids it (`CREATE INDEX CONCURRENTLY cannot run inside a transaction block`).

</details>
