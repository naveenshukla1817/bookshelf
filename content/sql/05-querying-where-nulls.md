---
title: "05. Querying Basics & Three-Valued NULL Logic"
order: 5
readTime: "8 min"
level: "Beginner"
---

# Querying Basics & Three-Valued NULL Logic

Why does `WHERE phone != '555-1234'` silently skip every customer whose phone number is `NULL`—and why does `WHERE phone = NULL` always return zero rows?

## The Mental Model: `NULL` Means "Unknown," Not Empty

In most languages, equality returns `TRUE` or `FALSE`. In SQL, comparisons involving `NULL` return a third truth value: **`UNKNOWN`**. Think of `NULL` as a sealed envelope: is the number inside equal to `5`? Unknown. Is it *not* equal to `5`? Also unknown! Because `WHERE` keeps **only** rows that evaluate strictly to `TRUE`, both `= NULL` and `!= NULL` drop `NULL` rows silently.

| Expression | Result in SQL | Kept by `WHERE`? |
|---|---|---|
| `phone = NULL` | `UNKNOWN` | No |
| `phone != NULL` | `UNKNOWN` | No |
| `phone IS NULL` | `TRUE` (if missing) | Yes |
| `phone IS NOT NULL` | `TRUE` (if present) | Yes |

## Filtering with `WHERE`, `AND`, `OR`, `IN`, and `BETWEEN`

`SELECT` chooses columns; `WHERE` filters rows using boolean predicates. Always wrap mixed `AND`/`OR` conditions in parentheses because `AND` binds tighter than `OR` (just like multiplication before addition).

```sql
SELECT id, name, category, price
FROM products
WHERE (category = 'audio' OR category = 'cables')
  AND price BETWEEN 15.00 AND 120.00   -- inclusive on both ends!
  AND status IN ('active', 'clearance')
  AND discontinued_at IS NULL;
```

- `BETWEEN a AND b` is **inclusive** (`>= a AND <= b`).
- `IN (...)` is clean shorthand for multiple `OR` equality checks.

## Pattern Matching with `LIKE` and `ILIKE`

Use `LIKE` for wildcard searches: `%` matches zero or more characters, and `_` matches exactly one character.

```sql
-- Case-sensitive in PostgreSQL; case-insensitive for ASCII in SQLite
SELECT email FROM customers WHERE email LIKE '%@gmail.com';

-- Case-insensitive search in PostgreSQL using ILIKE
SELECT name FROM products WHERE name ILIKE '%wireless%';
```

## Watch Out: `NOT IN` When the List Contains `NULL`

If you write `WHERE id NOT IN (1, 2, NULL)`, SQL expands it to `id != 1 AND id != 2 AND id != NULL`. Since `id != NULL` is `UNKNOWN`, the whole `AND` chain collapses to `UNKNOWN`—returning **zero rows**! Filter out `NULL`s explicitly or prefer `NOT EXISTS` when excluding subquery results.

## Practice

1. Write a query finding all orders placed `BETWEEN '2026-01-01' AND '2026-03-31'` where `shipped_at IS NULL`.
2. Fix a broken query: `SELECT * FROM users WHERE role = 'member' OR role = 'vip' AND is_active = TRUE;` so inactive VIPs are excluded properly.
3. Explain in your own words why `WHERE discount != 10` excludes rows where `discount` is `NULL`, and rewrite it to include them.
