---
title: "06. Sorting, Distinct & Pagination"
order: 6
readTime: "3 min"
level: "Beginner"
---

# Sorting, Distinct & Pagination

Why does `OFFSET 100000` slow an API endpoint to a crawl as your database grows—and how do production feeds paginate millions of rows in constant time?

## The Mental Model: Bookmarks Beat Counting From Page One

Relational tables have **no guaranteed row order** unless you explicitly specify `ORDER BY`. Without `ORDER BY`, two runs of the same `SELECT` can return rows in different orders as storage pages shift. When you paginate with `OFFSET 100000`, the database still reads and discards the first 100,000 rows on every single request. **Keyset (cursor) pagination** works like a bookmark: jump straight to `WHERE id < last_seen_id` using an index.

## Sorting with `ORDER BY` and `NULLS LAST`

You can sort by multiple columns and control where `NULL` values appear (`NULLS FIRST` or `NULLS LAST`).

```sql
SELECT id, name, category, rating
FROM products
WHERE is_active = TRUE
ORDER BY
    category ASC,
    rating DESC NULLS LAST,   -- keep unrated items at the bottom
    id ASC;                  -- deterministic tie-breaker!
```

Always include a unique tie-breaker (like `id ASC`) at the end of `ORDER BY` so equal ratings never shuffle unpredictably between page refreshes.

## Deduplicating Results with `DISTINCT`

`SELECT DISTINCT` removes duplicate rows across all selected columns—useful for listing unique values, though often a sign you should investigate why duplicates appeared.

```sql
-- List every unique country that has at least one customer
SELECT DISTINCT country
FROM customers
ORDER BY country ASC;
```

## `LIMIT`/`OFFSET` vs. Cursor Pagination

| Technique | Query Pattern | Speed at Page 10,000 | Best For |
|---|---|---|---|
| `LIMIT / OFFSET` | `LIMIT 20 OFFSET 199980` | Slow (scans & discards 200k rows) | Small admin tables, jumping to arbitrary page numbers |
| Keyset (Cursor) | `WHERE id > 199980 ORDER BY id LIMIT 20` | Fast (index lookup, constant time) | Infinite scroll, public APIs, mobile feeds |

```sql
-- Page 1: fetch the first 20 orders
SELECT id, created_at, total_cents
FROM orders
ORDER BY id ASC
LIMIT 20;

-- Page 2: resume cleanly from the last ID seen (e.g., 1042)
SELECT id, created_at, total_cents
FROM orders
WHERE id > 1042
ORDER BY id ASC
LIMIT 20;
```

## Watch Out: Unstable `OFFSET` Pagination on Live Data

If a new item is inserted at the top while a user reads page 1, `LIMIT 20 OFFSET 20` shifts every row down by one—causing the user to see row #20 duplicated on page 2! Keyset pagination eliminates duplicate/skipped rows completely.

## Key Takeaways

- Relational tables have no inherent ordering; always add `ORDER BY` with a unique tie-breaker (such as `id ASC`) for deterministic results.
- Control where missing values sort using `NULLS FIRST` or `NULLS LAST` (`ORDER BY rating DESC NULLS LAST`).
- `OFFSET` pagination scans and discards skipped rows ($O(\text{offset})$) and suffers from row drift on live inserts.
- Keyset (cursor) pagination (`WHERE (created_at, id) < ($1, $2)`) leverages B-Tree indexes for constant-time paging.

## Related Chapters

- [05. Querying Basics & Three-Valued NULL Logic](/book/sql/05-querying-where-nulls)
- [15. Indexes & Query Performance](/book/sql/15-indexes-query-plans)
- [08. Database Repositories (REST APIs)](/book/rest-apis/08-database-repositories)

## Practice

1. Write a query listing the top 5 most expensive active products, pushing products with `rating IS NULL` to the bottom using `NULLS LAST`.
2. Query all distinct `(country, city)` pairs from `customers`, sorted alphabetically by `country` then `city`.
3. Convert `SELECT id, title FROM posts ORDER BY created_at DESC LIMIT 10 OFFSET 20;` into a keyset-paginated query using `(created_at, id)` as the cursor.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
SELECT id, name, price, rating
FROM products
WHERE is_active = TRUE
ORDER BY rating DESC NULLS LAST, price DESC, id ASC
LIMIT 5;
```

Or if sorting strictly by price first and breaking ties by rating:

```sql
SELECT id, name, price, rating
FROM products
WHERE is_active = TRUE
ORDER BY price DESC, rating DESC NULLS LAST, id ASC
LIMIT 5;
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
SELECT DISTINCT country, city
FROM customers
ORDER BY country ASC, city ASC;
```

`DISTINCT` applies to the full `(country, city)` tuple, keeping one row per unique combination.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Pass the last seen `(created_at, id)` from the previous page as the cursor (tuple comparison works cleanly in PostgreSQL and modern SQLite 3.15+):

```sql
SELECT id, title, created_at
FROM posts
WHERE (created_at, id) < ('2026-04-01T12:00:00Z', 842)
ORDER BY created_at DESC, id DESC
LIMIT 10;
```

Adding `id DESC` as a tie-breaker guarantees no rows are skipped or duplicated when two posts share the exact same `created_at` timestamp.

</details>
