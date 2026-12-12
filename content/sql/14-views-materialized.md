---
title: "14. Views & Materialized Views"
order: 14
readTime: "4 min"
level: "Intermediate"
---

# Views & Materialized Views

How do you let analysts query clean revenue metrics without copy-pasting a 40-line multi-table join—and what changes when you need that summary cached on disk?

## The Mental Model: Saved Query vs. Saved Snapshot

A standard **`VIEW`** is a virtual table—nothing is stored on disk. Every time you `SELECT` from a view, the database splices the view's underlying SQL into your query and executes it against live tables. A **`MATERIALIZED VIEW`** (available in PostgreSQL) physically runs the query once and stores the resulting rows on disk like a real table—blazingly fast to read, at the cost of becoming stale until refreshed.

| Feature | `VIEW` (Virtual) | `MATERIALIZED VIEW` (Cached) |
|---|---|---|
| Storage | Zero extra row storage | Stores materialized rows on disk |
| Data freshness | Always 100% live | Point-in-time until `REFRESH` |
| Read speed | Runs underlying joins every time | Instant reads (supports indexes!) |
| Supported in | PostgreSQL, SQLite, all SQL DBs | PostgreSQL (SQLite uses summary tables) |

## Creating Clean Interfaces With `VIEW`

Views act as stable APIs over normalized schemas and hide sensitive columns (like `password_hash`):

```sql
CREATE OR REPLACE VIEW public_order_summary AS
SELECT
    o.id            AS order_id,
    c.full_name     AS customer_name,
    o.status,
    o.total_cents / 100.0 AS total_usd,
    o.created_at
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.status != 'draft';

-- Now any team member can query it cleanly:
SELECT customer_name, SUM(total_usd)
FROM public_order_summary
WHERE status = 'paid'
GROUP BY customer_name;
```

## Caching Heavy Aggregations With `MATERIALIZED VIEW`

When an executive dashboard aggregates 50 million `order_items` rows, running a live view on every page load crushes CPU. A materialized view computes it once and lets you add indexes directly on the cached result:

```sql
CREATE MATERIALIZED VIEW daily_sales_mv AS
SELECT
    created_at::DATE AS sale_date,
    COUNT(*)         AS order_count,
    SUM(total_cents) AS revenue_cents
FROM orders
WHERE status = 'paid'
GROUP BY created_at::DATE;

-- Index the cached view for instant date-range lookups
CREATE UNIQUE INDEX idx_daily_sales_date ON daily_sales_mv (sale_date);

-- Refresh later without blocking concurrent readers (requires a UNIQUE index!)
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales_mv;
```

## Watch Out: Stacking Views on Top of Views

Nesting View A inside View B inside View C looks tidy, but tricks teams into calling massive multi-way joins for a two-column lookup. Keep views shallow (one layer over base tables) and inspect `EXPLAIN ANALYZE` if a view suddenly slows down.

## Key Takeaways

- A standard `VIEW` stores no row data; it acts as a reusable, security-friendly query alias that always reflects live underlying tables.
- A `MATERIALIZED VIEW` caches query results physically on disk for fast dashboard reads and supports indexes directly on the cached output.
- Materialized views stay point-in-time until updated with `REFRESH MATERIALIZED VIEW [CONCURRENTLY]`.
- Avoid deep chains of nested views, which obscure expensive joins from callers and hinder query optimization.

## Related Chapters

- [11. Subqueries & Common Table Expressions (CTEs)](/book/sql/11-subqueries-ctes)
- [13. Database Design & Normalization](/book/sql/13-schema-design-normalization)
- [15. Indexes & Query Performance](/book/sql/15-indexes-query-plans)

## Practice

1. Create a `VIEW active_customers_v` that exposes `id`, `full_name`, and `country` while hiding `email` and `password_hash`.
2. Write a `MATERIALIZED VIEW` summarizing total units sold and revenue per `product_id`, plus a `UNIQUE INDEX` on `product_id`.
3. Explain why `REFRESH MATERIALIZED VIEW CONCURRENTLY` requires a `UNIQUE INDEX` and when a standard `VIEW` is the better choice.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
CREATE OR REPLACE VIEW active_customers_v AS
SELECT id, full_name, country
FROM customers
WHERE is_active = TRUE;
```

Granting analysts `SELECT` access on `active_customers_v` without direct access to `customers` protects PII (`email`) and credentials (`password_hash`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
CREATE MATERIALIZED VIEW product_sales_mv AS
SELECT
    oi.product_id,
    SUM(oi.quantity)                       AS total_units,
    SUM(oi.quantity * oi.unit_price_cents) AS total_revenue_cents
FROM order_items AS oi
JOIN orders AS o ON o.id = oi.order_id
WHERE o.status = 'paid'
GROUP BY oi.product_id;

CREATE UNIQUE INDEX idx_product_sales_mv_pid
ON product_sales_mv (product_id);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Without a `UNIQUE INDEX`, PostgreSQL cannot diff old vs. new rows in-place to apply incremental changes while readers query the view—so `CONCURRENTLY` would fail. Choose a standard `VIEW` whenever data must be strictly real-time (e.g., live inventory counts) or the underlying query is already fast via indexes; choose a `MATERIALIZED VIEW` when aggregating millions of rows for dashboards that tolerate slight staleness.

</details>
