---
title: "08. CASE, COALESCE & SQL Expressions"
order: 8
readTime: "4 min"
level: "Intermediate"
---

# CASE, COALESCE & SQL Expressions

How can a single `SELECT` query bucket prices into tiers, turn `NULL` discounts into `0`, and prevent a zero denominator from crashing your entire analytics report?

## The Mental Model: Inline Decision-Making Per Row

Instead of pulling raw rows into Python or JavaScript just to format strings, compute fallbacks, or classify tiers, SQL lets you transform values right inside the database engine. Because the database processes data close to disk in compiled C, computing expressions inside SQL avoids shipping megabytes of unnecessary rows over the network.

## Conditional Logic with `CASE WHEN`

`CASE` is SQL's `if / elif / else` expression. It evaluates branches top-to-bottom and stops at the first match. Always include an `ELSE` branch—otherwise unmatched rows silently return `NULL`.

```sql
SELECT
    id,
    total_cents / 100.0 AS amount_usd,
    CASE
        WHEN total_cents >= 20000 THEN 'enterprise'
        WHEN total_cents >= 5000  THEN 'standard'
        ELSE 'micro'
    END AS order_tier
FROM orders;
```

You can also combine `CASE` inside `SUM(...)` for cross-tab pivot counts that work across every SQL database:

```sql
SELECT
    SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)    AS paid_count,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count
FROM orders;
```

## `COALESCE` and `NULLIF`: Taming Missing Values & Zeroes

- **`COALESCE(a, b, ...)`** returns the first non-`NULL` argument—perfect for default values.
- **`NULLIF(a, b)`** returns `NULL` if `a = b`, otherwise returns `a`—the cleanest way to stop divide-by-zero errors!

```sql
SELECT
    sku,
    COALESCE(nickname, name, 'Unnamed Product') AS display_name,
    -- If views = 0, NULLIF turns 0 into NULL so division safely yields NULL instead of crashing
    ROUND(purchases * 100.0 / NULLIF(views, 0), 2) AS conversion_pct
FROM product_metrics;
```

## Essential String & Date Expressions

Cleaning text and truncating timestamps to months/days happen constantly in reporting queries:

```sql
-- Standardize email + extract signup month (PostgreSQL)
SELECT
    LOWER(TRIM(email)) AS clean_email,
    DATE_TRUNC('month', created_at) AS signup_month
FROM customers;
```

*(In SQLite, use `STRFTIME('%Y-%m', created_at)` for month bucketing.)*

## Watch Out: Integer Division Truncation

In both PostgreSQL and SQLite, `5 / 2` evaluates to `2` (not `2.5`) because both operands are integers! Always multiply by `1.0` or cast (`5::NUMERIC / 2`) before dividing when you expect decimals.

## Key Takeaways

- `CASE WHEN ... THEN ... ELSE ... END` evaluates branches in order and returns `NULL` if no branch matches and `ELSE` is omitted.
- Combine `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` for portable conditional counts across all SQL engines.
- `COALESCE(a, b, ...)` picks the first non-`NULL` fallback, while `NULLIF(x, 0)` turns zero denominators into `NULL` to prevent division-by-zero crashes.
- Multiply by `1.0` or cast to `NUMERIC` before dividing integers so decimal precision isn't truncated.

## Related Chapters

- [05. Querying Basics & Three-Valued NULL Logic](/book/sql/05-querying-where-nulls)
- [07. Aggregations & GROUP BY](/book/sql/07-aggregates-group-by)
- [12. Window Functions Mastery](/book/sql/12-window-functions)

## Practice

1. Write a `CASE` expression that labels products `'out_of_stock'` (`stock_qty = 0`), `'low'` (`<= 5`), or `'healthy'` (`> 5`).
2. Use `COALESCE` and `NULLIF` together to calculate `revenue / NULLIF(orders_count, 0)` defaulting to `0` when no orders exist.
3. Clean a `customers` query by trimming whitespace and lowercasing `email`, and bucketing `created_at` by month.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
SELECT
    id,
    name,
    stock_qty,
    CASE
        WHEN stock_qty = 0 THEN 'out_of_stock'
        WHEN stock_qty <= 5 THEN 'low'
        ELSE 'healthy'
    END AS stock_status
FROM products;
```

Because `CASE` short-circuits top-to-bottom, `stock_qty = 0` is matched first, leaving `1..5` for the `<= 5` branch.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
SELECT
    customer_id,
    COALESCE(ROUND(revenue * 1.0 / NULLIF(orders_count, 0), 2), 0) AS avg_order_value
FROM customer_stats;
```

When `orders_count` is `0`, `NULLIF(0, 0)` returns `NULL`, making the division yield `NULL` safely instead of an error; `COALESCE(..., 0)` then converts that `NULL` to `0`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
-- PostgreSQL
SELECT
    id,
    LOWER(TRIM(email))               AS clean_email,
    DATE_TRUNC('month', created_at)  AS signup_month
FROM customers;

-- SQLite equivalent for month bucketing:
-- STRFTIME('%Y-%m', created_at) AS signup_month
```

</details>
