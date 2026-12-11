---
title: "07. Aggregations & GROUP BY"
order: 7
readTime: "8 min"
level: "Beginner"
---

# Aggregations & GROUP BY

Why does `COUNT(phone)` return a smaller number than `COUNT(*)` on the exact same table—and why does SQL refuse to let you put an aggregate function inside a `WHERE` clause?

## The Mental Model: Buckets Before Summaries

SQL executes a query in a strict logical pipeline: first `FROM` and `WHERE` filter individual rows, **then** `GROUP BY` sorts those surviving rows into buckets, **then** aggregate functions collapse each bucket into a single summary row, and **finally** `HAVING` filters the finished buckets.

```
FROM -> WHERE (filter rows) -> GROUP BY (make buckets) -> Aggregates -> HAVING (filter buckets) -> ORDER BY
```

Because `WHERE` runs *before* buckets exist, it cannot reference `SUM(...)` or `COUNT(*)`. That job belongs to `HAVING`.

## Core Aggregate Functions

| Function | Ignores `NULL`? | Purpose |
|---|---|---|
| `COUNT(*)` | No (counts rows) | Total rows in each group |
| `COUNT(col)` | Yes | Non-null values in `col` |
| `SUM(col)` | Yes | Total of numeric values |
| `AVG(col)` | Yes | Mean of non-null values |
| `MIN(col)` / `MAX(col)` | Yes | Smallest / largest value |

```sql
SELECT
    COUNT(*)                AS total_customers,
    COUNT(phone)            AS customers_with_phone,
    COUNT(DISTINCT country) AS distinct_countries
FROM customers;
```

## Grouping with `GROUP BY` and Filtering with `HAVING`

Every non-aggregated column in `SELECT` **must** appear in `GROUP BY`. Use `WHERE` to exclude irrelevant rows *before* grouping (much faster), and `HAVING` to filter the summarized groups afterward.

```sql
SELECT
    category,
    COUNT(*)        AS item_count,
    ROUND(AVG(price), 2) AS avg_price,
    MAX(price)      AS max_price
FROM products
WHERE is_active = TRUE           -- step 1: drop inactive products first
GROUP BY category                -- step 2: bucket by category
HAVING COUNT(*) >= 5             -- step 3: keep only categories with 5+ items
ORDER BY avg_price DESC;
```

In PostgreSQL, you can also filter conditionally inside an aggregate using `FILTER (WHERE ...)`:

```sql
SELECT
    customer_id,
    COUNT(*) FILTER (WHERE status = 'paid')      AS paid_orders,
    COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_orders
FROM orders
GROUP BY customer_id;
```

## Watch Out: Selecting Ungrouped Columns

Writing `SELECT category, name, MAX(price) FROM products GROUP BY category;` fails in PostgreSQL and modern SQL with *"column products.name must appear in the GROUP BY clause"*—because a category bucket contains many product names! Either aggregate `name` or use a window function (Chapter 12) to fetch the row owning the max price.

## Practice

1. Write a query on `orders` showing total order count and total revenue (`SUM(total_cents)`) per `status`, ordered by revenue descending.
2. Modify the query to ignore test orders (`WHERE customer_id != 1`) before grouping, and keep only statuses with `SUM(total_cents) > 10000`.
3. Explain why `AVG(discount)` differs from `SUM(discount) / COUNT(*)` when half the rows have `discount IS NULL`.
