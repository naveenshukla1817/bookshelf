---
title: "12. Window Functions Mastery"
order: 12
readTime: "6 min"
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

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "Window Function Partition Frames",
  "caption": "PARTITION BY splits rows into independent groups (C1 vs C2); a sliding frame (ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) aggregates the highlighted window without collapsing rows.",
  "items": [
    { "label": "$10", "sub": "C1: d1", "tone": "default" },
    { "label": "$25", "sub": "C1: d2", "tone": "amber" },
    { "label": "$15", "sub": "C1: d3", "tone": "amber" },
    { "label": "$40", "sub": "C1: d4", "tone": "accent" },
    { "label": "$20", "sub": "C2: d1", "tone": "emerald" },
    { "label": "$35", "sub": "C2: d2", "tone": "emerald" }
  ],
  "highlightRange": [1, 3],
  "pointersTop": [
    { "index": 0, "label": "Part C1", "tone": "default" },
    { "index": 3, "label": "CURR ROW", "tone": "accent" },
    { "index": 4, "label": "Part C2", "tone": "emerald" }
  ]
}
```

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

## Key Takeaways

- Window functions compute ranks, running totals, and cross-row comparisons via `OVER (PARTITION BY ... ORDER BY ...)` **without** collapsing rows like `GROUP BY`.
- Know your tie-breakers: `ROW_NUMBER()` assigns unique sequential integers, `RANK()` leaves gaps after ties, and `DENSE_RANK()` has no gaps.
- `ROWS BETWEEN ...` defines exact physical row frames for moving averages and cumulative totals, while `LAG()` and `LEAD()` inspect adjacent rows without self-joins.
- Because window functions execute after `WHERE` and `GROUP BY`, wrap them in a CTE or subquery before filtering on their results.

## Related Chapters

- [07. Aggregations & GROUP BY](/book/sql/07-aggregates-group-by)
- [11. Subqueries & Common Table Expressions (CTEs)](/book/sql/11-subqueries-ctes)
- [20. Capstone: E-Commerce & Analytics Database](/book/sql/20-capstone-ecommerce-db)

## Practice

1. Use `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC)` inside a CTE to fetch each customer's single most recent order.
2. Compute a 7-row moving average of daily revenue using `AVG(daily_rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.
3. Use `LAG()` to calculate the number of days elapsed between each customer's consecutive orders.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
WITH ranked_orders AS (
    SELECT
        id,
        customer_id,
        total_cents,
        created_at,
        ROW_NUMBER() OVER (
            PARTITION BY customer_id
            ORDER BY created_at DESC, id DESC
        ) AS rn
    FROM orders
)
SELECT id, customer_id, total_cents, created_at
FROM ranked_orders
WHERE rn = 1;
```

Adding `id DESC` breaks ties deterministically if two orders share the exact same timestamp.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
WITH daily_sales AS (
    SELECT
        created_at::DATE AS day,
        SUM(total_cents) AS daily_rev
    FROM orders
    WHERE status = 'paid'
    GROUP BY created_at::DATE
)
SELECT
    day,
    daily_rev,
    ROUND(
        AVG(daily_rev) OVER (
            ORDER BY day
            ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ),
        2
    ) AS moving_avg_7d
FROM daily_sales
ORDER BY day;
```

`6 PRECEDING AND CURRENT ROW` creates a 7-row window (the current day plus the 6 prior days in the sorted output).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
-- PostgreSQL (subtracting two DATEs yields integer days; for TIMESTAMPTZ use EXTRACT(DAY FROM ...))
SELECT
    customer_id,
    id AS order_id,
    created_at::DATE AS order_date,
    created_at::DATE - LAG(created_at::DATE) OVER (
        PARTITION BY customer_id
        ORDER BY created_at, id
    ) AS days_since_prev_order
FROM orders;
```

For each customer's very first order, `LAG()` returns `NULL`, so `days_since_prev_order` is cleanly `NULL`.

</details>
