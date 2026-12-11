---
title: "08. CASE, COALESCE & SQL Expressions"
order: 8
readTime: "7 min"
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

## Practice

1. Write a `CASE` expression that labels products `'out_of_stock'` (`stock_qty = 0`), `'low'` (`<= 5`), or `'healthy'` (`> 5`).
2. Use `COALESCE` and `NULLIF` together to calculate `revenue / NULLIF(orders_count, 0)` defaulting to `0` when no orders exist.
3. Clean a `customers` query by trimming whitespace and lowercasing `email`, and bucketing `created_at` by month.
