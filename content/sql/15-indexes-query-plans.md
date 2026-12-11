---
title: "15. Indexes & Query Performance"
order: 15
readTime: "9 min"
level: "Advanced"
---

# Indexes & Query Performance

Why can adding one single line of SQL shrink a 4-second query down to 0.3 milliseconds—and why does slapping an index on every column quietly wreck write throughput?

## The Mental Model: A Book's Back-of-Book Index

Without an index, finding `email = 'asha@example.com'` in a 5-million-row `customers` table forces a **Sequential Scan**—the database reads every single page on disk from start to finish. A **B-Tree index** maintains a sorted tree of keys pointing straight to row locations on disk. Instead of checking 5,000,000 rows, a balanced B-Tree finds the exact row in ~23 comparisons (`O(log N)`).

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

## Practice

1. Run `EXPLAIN QUERY PLAN` (SQLite) or `EXPLAIN ANALYZE` (PostgreSQL) on a filtered `orders` query before and after adding a composite index.
2. Design a covering index (`INCLUDE`) for `SELECT status, total_cents FROM orders WHERE customer_id = $1`.
3. Rewrite `WHERE EXTRACT(YEAR FROM created_at) = 2026` into a sargable date-range filter that can use a standard B-Tree index on `created_at`.
