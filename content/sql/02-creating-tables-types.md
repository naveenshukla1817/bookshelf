---
title: "02. Creating Tables & Data Types"
order: 2
readTime: "5 min"
level: "Beginner"
---

# Creating Tables & Data Types

Why can storing a product price as a floating-point number quietly make `0.10 + 0.20` equal `0.30000000000000004`—and how does picking the right column type stop financial bugs before a single row is inserted?

## The Mental Model: Blueprints Before Concrete

Before you store a single record, you hand the database a blueprint using `CREATE TABLE`. Every column gets a **data type** (what kind of bytes it stores) and optional **column rules** like `NOT NULL` or `DEFAULT`. Unlike dynamic languages where variables morph freely, a table blueprint rejects bad shapes at the door so downstream queries never have to guess.

## Core SQL Data Types

While SQL dialects vary slightly, five fundamental types cover 95% of real-world schemas:

| Type | PostgreSQL / Standard SQL | SQLite Affinity | Best Used For |
|---|---|---|---|
| Whole numbers | `INTEGER` / `BIGINT` | `INTEGER` | Counts, quantities, IDs |
| Exact decimals | `NUMERIC(10, 2)` | `NUMERIC` / `INTEGER` (cents) | Money, tax rates, measurements |
| Text strings | `TEXT` / `VARCHAR(N)` | `TEXT` | Names, emails, slugs, descriptions |
| True / False | `BOOLEAN` | `INTEGER` (0/1) | Flags like `is_active`, `is_verified` |
| Date + Time | `TIMESTAMPTZ` | `TEXT` (ISO-8601) | `created_at`, order timestamps |

Never use `FLOAT` or `REAL` for currency—binary floating-point arithmetic introduces rounding drift. Use exact `NUMERIC(10, 2)` (10 total digits, 2 after the decimal point) or store integer cents (`INTEGER`).

```sql
-- Blueprint for a products table with strict types and defaults
CREATE TABLE products (
    id          INTEGER PRIMARY KEY,
    sku         TEXT NOT NULL,
    name        TEXT NOT NULL,
    price       NUMERIC(10, 2) NOT NULL,
    stock_qty   INTEGER NOT NULL DEFAULT 0,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## Enforcing Completeness with `NOT NULL` and `DEFAULT`

By default, every column in SQL allows `NULL` (an unknown or missing value). Adding `NOT NULL` forces callers to provide a real value—or supply a fallback via `DEFAULT`.

- `NOT NULL`: Guarantees `sku`, `name`, and `price` can never be blank/unknown.
- `DEFAULT 0`: Automatically sets `stock_qty` to `0` if omitted during `INSERT`.
- `DEFAULT CURRENT_TIMESTAMP`: Stamps creation time automatically on the database server, avoiding client clock skew.

## Modifying or Removing a Table

During early development you can inspect or reset a table cleanly:

```sql
-- Add a new optional column to an existing table
ALTER TABLE products ADD COLUMN category TEXT DEFAULT 'general';

-- Permanently remove a table and ALL its data
DROP TABLE IF EXISTS products_old;
```

## Watch Out: `TIMESTAMP` Without Time Zone

In PostgreSQL, plain `TIMESTAMP` discards time-zone offsets, turning `"2026-05-01 09:00+05:30"` into a naive wall-clock time that breaks for global users. Always choose `TIMESTAMPTZ` (`TIMESTAMP WITH TIME ZONE`), which normalizes timestamps to UTC internally and renders them accurately in any client zone.

## Key Takeaways

- Choose exact `NUMERIC(p, s)` or integer cents (`INTEGER`) for financial amounts—never binary floating-point types (`FLOAT`/`REAL`).
- Add `NOT NULL` and `DEFAULT` constraints directly in `CREATE TABLE` so incomplete or malformed records are rejected at the storage layer.
- Use `TIMESTAMPTZ` instead of naive `TIMESTAMP` so dates remain unambiguous across time zones.
- `ALTER TABLE ... ADD COLUMN` evolves existing tables, though adding `NOT NULL` to populated tables requires a `DEFAULT` value.

## Related Chapters

- [01. What Are Databases & Setup](/book/sql/01-databases-setup)
- [03. Primary Keys, Foreign Keys & Constraints](/book/sql/03-keys-constraints)
- [13. Database Design & Normalization](/book/sql/13-schema-design-normalization)

## Practice

1. Write a `CREATE TABLE users` statement with `id`, `email` (`NOT NULL`), `full_name` (`NOT NULL`), `is_admin` (`BOOLEAN` defaulting to `FALSE`), and `created_at` (`TIMESTAMPTZ` defaulting to `CURRENT_TIMESTAMP`).
2. Add a `bio TEXT` column to `users` using `ALTER TABLE`, and verify why `NOT NULL` without a `DEFAULT` fails if rows already exist.
3. Create an `invoices` table that stores `subtotal` and `tax` using `NUMERIC(12, 2)`—and explain why `REAL` would be dangerous here.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
CREATE TABLE users (
    id         INTEGER PRIMARY KEY,
    email      TEXT NOT NULL,
    full_name  TEXT NOT NULL,
    is_admin   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Setting `NOT NULL DEFAULT FALSE` on `is_admin` ensures every user starts as a non-admin even when omitted from `INSERT`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
ALTER TABLE users ADD COLUMN bio TEXT;
```

If `users` already contains rows, `ALTER TABLE users ADD COLUMN bio TEXT NOT NULL;` fails because the database has no value to populate `bio` on those existing rows—violating `NOT NULL` immediately. Supplying a `DEFAULT ''` (or making it nullable first, backfilling, then adding `NOT NULL`) solves it.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
CREATE TABLE invoices (
    id         INTEGER PRIMARY KEY,
    subtotal   NUMERIC(12, 2) NOT NULL,
    tax        NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

`REAL` uses binary IEEE-754 floating point, which cannot represent base-10 fractions like `0.10` or `0.20` exactly (`0.1 + 0.2 = 0.30000000000000004`). Over thousands of invoices, rounding drift breaks ledger reconciliations; `NUMERIC(12, 2)` stores exact base-10 decimals.

</details>
