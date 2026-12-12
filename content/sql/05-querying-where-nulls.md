---
title: "05. Querying Basics & Three-Valued NULL Logic"
order: 5
readTime: "4 min"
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

```diagram
{
  "type": "flow",
  "title": "Logical SQL SELECT Execution Order",
  "caption": "Even though you write SELECT first, the engine evaluates FROM/JOIN and WHERE before grouping, projecting aliases, and sorting.",
  "nodes": [
    { "id": "from", "label": "FROM / JOIN", "sub": "1. Source tables", "tone": "default" },
    { "id": "where", "label": "WHERE", "sub": "2. Filter raw rows", "tone": "amber" },
    { "id": "group", "label": "GROUP BY", "sub": "3. Bucket rows", "tone": "default" },
    { "id": "having", "label": "HAVING", "sub": "4. Filter buckets", "tone": "default" },
    { "id": "select", "label": "SELECT", "sub": "5. Project & alias", "tone": "accent" },
    { "id": "order", "label": "ORDER BY / LIMIT", "sub": "6. Sort & slice", "tone": "emerald" }
  ],
  "edges": ["rows", "keep TRUE", "groups", "keep TRUE", "final set"]
}
```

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

## Key Takeaways

- SQL uses three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`): any `= NULL` or `!= NULL` comparison evaluates to `UNKNOWN` and is dropped by `WHERE`.
- Always test missing values with `IS NULL` or `IS NOT NULL` (or `IS DISTINCT FROM` in PostgreSQL).
- `AND` has higher precedence than `OR`, so always group mixed boolean conditions with parentheses.
- SQL executes `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`, which is why `WHERE` cannot reference `SELECT` aliases.

## Related Chapters

- [04. Inserting, Updating & Deleting Safely](/book/sql/04-insert-update-delete)
- [06. Sorting, Distinct & Pagination](/book/sql/06-sorting-limiting-pagination)
- [07. Aggregations & GROUP BY](/book/sql/07-aggregates-group-by)

## Practice

1. Write a query finding all orders placed `BETWEEN '2026-01-01' AND '2026-03-31'` where `shipped_at IS NULL`.
2. Fix a broken query: `SELECT * FROM users WHERE role = 'member' OR role = 'vip' AND is_active = TRUE;` so inactive VIPs are excluded properly.
3. Explain in your own words why `WHERE discount != 10` excludes rows where `discount` is `NULL`, and rewrite it to include them.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
SELECT id, customer_id, created_at
FROM orders
WHERE created_at >= '2026-01-01'
  AND created_at < '2026-04-01'
  AND shipped_at IS NULL;
```

*(Note: using `>= '2026-01-01' AND < '2026-04-01'` or `BETWEEN '2026-01-01' AND '2026-03-31'` depends on whether `created_at` includes time-of-day; for `DATE` columns `BETWEEN '2026-01-01' AND '2026-03-31'` is exact, while half-open ranges handle timestamps cleanly.)*

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Because `AND` binds tighter than `OR`, the original query was parsed as `role = 'member' OR (role = 'vip' AND is_active = TRUE)`. Wrap the `OR` condition in parentheses:

```sql
SELECT *
FROM users
WHERE (role = 'member' OR role = 'vip')
  AND is_active = TRUE;
```

Or more cleanly using `IN`:

```sql
SELECT *
FROM users
WHERE role IN ('member', 'vip')
  AND is_active = TRUE;
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

When `discount` is `NULL`, `discount != 10` evaluates to `UNKNOWN` (not `TRUE`), and `WHERE` only keeps rows that evaluate strictly to `TRUE`. To include rows with no discount (`NULL`), handle `NULL` explicitly:

```sql
SELECT *
FROM products
WHERE discount != 10 OR discount IS NULL;

-- Or in PostgreSQL / modern SQL:
SELECT *
FROM products
WHERE discount IS DISTINCT FROM 10;
```

</details>
