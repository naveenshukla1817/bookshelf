---
title: "15. Indexes & Query Performance"
order: 15
readTime: "4 min"
level: "Advanced"
---

# Indexes & Query Performance

Why can adding one single line of SQL shrink a 4-second query down to 0.3 milliseconds—and why does slapping an index on every column quietly wreck write throughput?

## The Mental Model: A Book's Back-of-Book Index

Without an index, finding `email = 'asha@example.com'` in a 5-million-row `customers` table forces a **Sequential Scan**—the database reads every single page on disk from start to finish. A **B-Tree index** maintains a sorted tree of keys pointing straight to row locations on disk. Instead of checking 5,000,000 rows, a balanced B-Tree finds the exact row in ~23 comparisons (`O(log N)`).

```diagram
{
  "type": "tree",
  "title": "B-Tree Index Balanced Lookup (id = 42)",
  "caption": "Instead of scanning millions of table rows, a balanced B-Tree traverses root -> internal -> leaf in ~3-4 page reads (O(log N)) to locate the exact heap row.",
  "nodes": [
    { "id": "root", "label": "[25 | 60]", "sub": "Root page", "x": 280, "y": 40, "tone": "amber" },
    { "id": "n1", "label": "[10 | 18]", "sub": "< 25", "x": 115, "y": 120, "tone": "default" },
    { "id": "n2", "label": "[35 | 42]", "sub": "25..59", "x": 280, "y": 120, "tone": "amber" },
    { "id": "n3", "label": "[75 | 90]", "sub": ">= 60", "x": 445, "y": 120, "tone": "default" },
    { "id": "l1", "label": "10..24", "sub": "Leaf", "x": 115, "y": 205, "tone": "default" },
    { "id": "l2", "label": "25..41", "sub": "Leaf", "x": 235, "y": 205, "tone": "default" },
    { "id": "l3", "label": "42 -> heap", "sub": "Match!", "x": 345, "y": 205, "tone": "emerald" },
    { "id": "l4", "label": "60..99", "sub": "Leaf", "x": 465, "y": 205, "tone": "default" }
  ],
  "edges": [
    { "from": "root", "to": "n1", "directed": true, "tone": "default" },
    { "from": "root", "to": "n2", "directed": true, "tone": "amber" },
    { "from": "root", "to": "n3", "directed": true, "tone": "default" },
    { "from": "n1", "to": "l1", "directed": true, "tone": "default" },
    { "from": "n2", "to": "l2", "directed": true, "tone": "default" },
    { "from": "n2", "to": "l3", "directed": true, "tone": "amber" },
    { "from": "n3", "to": "l4", "directed": true, "tone": "default" }
  ],
  "badges": [
    { "label": "3 page reads (O log N)", "x": 445, "y": 40, "tone": "emerald" }
  ]
}
```

The trade-off? Every `INSERT`, `UPDATE`, or `DELETE` on an indexed column must update both the table **and** every matching B-Tree—plus indexes consume RAM and disk.

## Composite Indexes: Column Order Matters!

A composite index on `(customer_id, created_at DESC)` sorts rows first by `customer_id`, then by `created_at` within each customer—just like a phone book sorted by `(last_name, first_name)`.

```sql
-- Ideal for: WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10
CREATE INDEX idx_orders_customer_date
ON orders (customer_id, created_at DESC);

-- Partial index: index ONLY pending orders (tiny, ultra-fast queue!)
CREATE INDEX idx_orders_pending
ON orders (created_at)
WHERE status = 'pending';
```

**Left-Prefix Rule**: `(customer_id, created_at)` accelerates queries filtering on `(customer_id)` alone or `(customer_id, created_at)`, **not** queries filtering only on `created_at`! Put equality columns (`=`) first and range/sort columns (`>`, `ORDER BY`) second.

## Reading `EXPLAIN ANALYZE`

Never guess performance—ask the query planner. `EXPLAIN ANALYZE` actually executes the query and reports real timings and row counts:

```sql
EXPLAIN ANALYZE
SELECT id, total_cents
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 10;
```

Look for these key signals in the plan output:
- **`Seq Scan`**: Reads the whole table (fine for tiny tables; red flag on millions of rows).
- **`Index Scan` / `Index Only Scan`**: Jumps straight to matching rows (`Index Only Scan` / **covering index** with `INCLUDE (total_cents)` avoids touching the main table heap at all!).
- **Estimated vs. Actual rows**: Huge gaps mean table statistics are stale (`ANALYZE orders;`).

## Watch Out: Non-Sargable Predicates Disable Indexes

Wrapping an indexed column in a function like `WHERE LOWER(email) = 'asha@example.com'` or `WHERE YEAR(created_at) = 2026` forces a `Seq Scan` because the B-Tree stores raw `email` / `created_at` values! Either rewrite predicates as ranges (`created_at >= '2026-01-01' AND created_at < '2027-01-01'`) or create an expression index (`ON customers (LOWER(email))`).

## Key Takeaways

- B-Tree indexes turn $O(N)$ sequential table scans into $O(\log N)$ balanced lookups, at the cost of extra disk space and slower writes.
- Follow the **left-prefix rule** on composite indexes: put equality (`=`) columns first and range or `ORDER BY` columns second.
- Use `EXPLAIN ANALYZE` to inspect real execution plans (`Seq Scan` vs. `Index Scan` vs. `Index Only Scan`) and verify planner row estimates.
- Keep predicates **sargable**—avoid wrapping indexed columns in functions unless you explicitly create an expression index.

## Related Chapters

- [06. Sorting, Distinct & Pagination](/book/sql/06-sorting-limiting-pagination)
- [18. Schema Migrations & Safe Evolution](/book/sql/18-migrations-seeding)
- [13. Binary Search Trees (DSA)](/book/dsa/13-binary-search-trees)

## Practice

1. Run `EXPLAIN QUERY PLAN` (SQLite) or `EXPLAIN ANALYZE` (PostgreSQL) on a filtered `orders` query before and after adding a composite index.
2. Design a covering index (`INCLUDE`) for `SELECT status, total_cents FROM orders WHERE customer_id = $1`.
3. Rewrite `WHERE EXTRACT(YEAR FROM created_at) = 2026` into a sargable date-range filter that can use a standard B-Tree index on `created_at`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
-- Before index: expect SCAN orders (SQLite) or Seq Scan on orders (PG)
EXPLAIN ANALYZE
SELECT id, total_cents
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 10;

CREATE INDEX idx_orders_cust_created
ON orders (customer_id, created_at DESC);

-- After index: expect Index Scan Backward / SEARCH orders USING INDEX
EXPLAIN ANALYZE
SELECT id, total_cents
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 10;
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

In PostgreSQL, `INCLUDE` attaches non-key payload columns to leaf pages so the query finishes via an `Index Only Scan` without reading the table heap:

```sql
CREATE INDEX idx_orders_customer_covering
ON orders (customer_id)
INCLUDE (status, total_cents);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Replace the function call on `created_at` with a half-open range comparison so the planner can seek directly into the B-Tree:

```sql
SELECT id, total_cents
FROM orders
WHERE created_at >= '2026-01-01T00:00:00Z'
  AND created_at <  '2027-01-01T00:00:00Z';
```

</details>
