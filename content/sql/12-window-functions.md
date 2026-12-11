---
title: "12. Window Functions Mastery"
order: 12
readTime: "9 min"
level: "Intermediate"
---

# Window Functions Mastery

How can you compute a running total, rank products inside each category, and compare every order to the customer's previous order—without collapsing your rows with `GROUP BY`?

## The Mental Model: Grouping Without Squashing Rows

`GROUP BY` crushes ten individual order rows down into one summary row. A **window function** calculates aggregates or rankings *across* a sliding "window" of related rows while **keeping every original row intact**. You declare that window with `OVER (...)`.

```sql
function_name(...) OVER (
    PARTITION BY group_col   -- optional: restart calculation per group
    ORDER BY sort_col        -- optional: define ordering for ranks / running totals
)
```

## Ranking: `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()`

When two items tie on price or score, the three ranking functions handle ties differently:

| Score | `ROW_NUMBER()` | `RANK()` | `DENSE_RANK()` |
|---|---|---|---|
| 100 | 1 | 1 | 1 |
| 100 | 2 | 1 | 1 |
| 90 | 3 | 3 (skips 2!) | 2 (no gap) |

```sql
-- Top 3 highest-priced products per category
WITH ranked AS (
    SELECT
        category,
        name,
        price,
        DENSE_RANK() OVER (
            PARTITION BY category
            ORDER BY price DESC
        ) AS price_rank
    FROM products
)
SELECT category, name, price, price_rank
FROM ranked
WHERE price_rank <= 3;
```

## Running Totals & Moving Averages

Adding `ORDER BY` inside `OVER (...)` turns `SUM()` into a cumulative running total:

```sql
SELECT
    id,
    created_at::DATE AS order_date,
    total_cents,
    SUM(total_cents) OVER (
        ORDER BY created_at, id
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_revenue_cents
FROM orders
WHERE status = 'paid';
```

## Time Travel With `LAG()` and `LEAD()`

`LAG(col, 1)` peeks at the previous row in the window; `LEAD(col, 1)` peeks at the next row—eliminating messy self-joins for period-over-period comparisons.

```sql
SELECT
    customer_id,
    created_at,
    total_cents,
    LAG(total_cents) OVER (
        PARTITION BY customer_id
        ORDER BY created_at
    ) AS previous_order_cents,
    total_cents - LAG(total_cents) OVER (
        PARTITION BY customer_id
        ORDER BY created_at
    ) AS delta_cents
FROM orders;
```

## Watch Out: Filtering Window Functions Directly in `WHERE`

Window functions run **after** `WHERE` and `GROUP BY`, so `WHERE ROW_NUMBER() OVER (...) = 1` throws a syntax error! Wrap the window calculation in a CTE (as shown in the top-3 example above), then filter in the outer `SELECT`.

## Practice

1. Use `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC)` inside a CTE to fetch each customer's single most recent order.
2. Compute a 7-row moving average of daily revenue using `AVG(daily_rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.
3. Use `LAG()` to calculate the number of days elapsed between each customer's consecutive orders.
