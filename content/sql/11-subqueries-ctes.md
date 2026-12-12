---
title: "11. Subqueries & Common Table Expressions (CTEs)"
order: 11
readTime: "5 min"
level: "Intermediate"
---

# Subqueries & Common Table Expressions (CTEs)

Why do deeply nested subqueries turn SQL into an unreadable pyramid of parentheses—and how do `WITH` CTEs let you write complex multi-step pipelines from top to bottom?

## The Mental Model: Named Scratchpads Instead of Nested Dolls

A subquery is a query nested inside another query—like Russian nesting dolls. While fine for a quick scalar value or `EXISTS` check, nesting three subqueries inside `FROM` forces readers to read inside-out. **Common Table Expressions (CTEs)** introduced by `WITH` let you name each intermediate step sequentially, just like assigning variables before returning a result.

## Subqueries: Scalar, `IN`, and `EXISTS`

Subqueries shine in three specific spots:
1. **Scalar subquery**: Returns a single value (e.g., comparing against an overall average).
2. **`EXISTS` / `NOT EXISTS`**: Checks whether at least one matching row exists—and stops scanning the moment it finds the first match!

```sql
-- Customers who have placed at least one paid order > $200
SELECT c.id, c.full_name
FROM customers AS c
WHERE EXISTS (
    SELECT 1
    FROM orders AS o
    WHERE o.customer_id = c.id
      AND o.status = 'paid'
      AND o.total_cents > 20000
);
```

Prefer `NOT EXISTS` over `NOT IN`—it handles `NULL`s safely and often uses faster index semi-joins.

## Readable Pipelines with `WITH` CTEs

Chain logical steps top-to-bottom using `WITH`:

```diagram
{
  "type": "flow",
  "title": "CTE & Subquery Data Pipeline",
  "caption": "CTEs break multi-step transformations into named sequential stages that read top-to-bottom instead of inside-out nested subqueries.",
  "nodes": [
    { "id": "raw", "label": "orders (paid)", "sub": "Filter raw rows", "tone": "default" },
    { "id": "cte1", "label": "customer_totals", "sub": "CTE 1: SUM per user", "tone": "amber" },
    { "id": "cte2", "label": "vip_customers", "sub": "CTE 2: >= 50000", "tone": "accent" },
    { "id": "out", "label": "Final SELECT", "sub": "JOIN users & ORDER", "tone": "emerald" }
  ],
  "edges": ["GROUP BY", "WHERE", "JOIN"]
}
```

```sql
WITH customer_totals AS (
    SELECT
        customer_id,
        COUNT(*)         AS order_count,
        SUM(total_cents) AS lifetime_cents
    FROM orders
    WHERE status = 'paid'
    GROUP BY customer_id
),
vip_customers AS (
    SELECT customer_id, lifetime_cents
    FROM customer_totals
    WHERE lifetime_cents >= 50000
)
SELECT c.full_name, v.lifetime_cents / 100.0 AS lifetime_usd
FROM vip_customers AS v
JOIN customers AS c ON c.id = v.customer_id
ORDER BY v.lifetime_cents DESC;
```

## Recursive CTEs: Walking Trees & Hierarchies

Add `RECURSIVE` to walk variable-depth hierarchies (org charts, category trees, threaded comments):

```sql
WITH RECURSIVE org_tree AS (
    -- Anchor: start at the CEO (no manager)
    SELECT id, full_name, manager_id, 0 AS depth
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    -- Recursive step: attach direct reports one level deeper
    SELECT e.id, e.full_name, e.manager_id, t.depth + 1
    FROM employees AS e
    JOIN org_tree AS t ON e.manager_id = t.id
)
SELECT id, full_name, depth FROM org_tree ORDER BY depth, id;
```

## Watch Out: Infinite Loops in Recursive CTEs

If a row accidentally references itself (`id = manager_id`) or forms a cycle (`A -> B -> A`), a recursive CTE runs forever until memory runs out! Always add a `WHERE depth < 20` safety cap (or PostgreSQL's `CYCLE` clause) during development.

## Key Takeaways

- Prefer `EXISTS` / `NOT EXISTS` over `IN` / `NOT IN` when testing membership against subqueries—they short-circuit early and handle `NULL`s safely.
- `WITH` CTEs turn deeply nested subqueries into linear, readable, named pipeline stages.
- `WITH RECURSIVE` pairs an anchor query (`UNION ALL`) with a self-referencing step to walk variable-depth trees and graphs.
- Always guard recursive CTEs with a maximum depth limit or `CYCLE` detection to prevent infinite loops on dirty data.

## Related Chapters

- [09. Joins Visualized: INNER & LEFT JOIN](/book/sql/09-joins-inner-left)
- [10. Advanced Joins: SELF, FULL & Set Ops](/book/sql/10-advanced-joins-unions)
- [12. Window Functions Mastery](/book/sql/12-window-functions)

## Practice

1. Rewrite a `WHERE id IN (SELECT customer_id FROM orders WHERE ...)` query using `EXISTS` instead.
2. Build a two-step CTE that computes monthly revenue first, then selects only months beating the overall monthly average.
3. Write a recursive CTE starting at a root category (`parent_id IS NULL`) that outputs every descendant category with its `depth` level.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
SELECT c.id, c.full_name
FROM customers AS c
WHERE EXISTS (
    SELECT 1
    FROM orders AS o
    WHERE o.customer_id = c.id
      AND o.status = 'paid'
);
```

`EXISTS` stops scanning `orders` for a customer as soon as it finds the very first paid order, and never suffers from `NULL` pitfalls.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
WITH monthly_revenue AS (
    SELECT
        DATE_TRUNC('month', created_at) AS month_start,
        SUM(total_cents)                AS revenue_cents
    FROM orders
    WHERE status = 'paid'
    GROUP BY DATE_TRUNC('month', created_at)
),
overall_avg AS (
    SELECT AVG(revenue_cents) AS avg_cents
    FROM monthly_revenue
)
SELECT m.month_start, m.revenue_cents
FROM monthly_revenue AS m
CROSS JOIN overall_avg AS a
WHERE m.revenue_cents > a.avg_cents
ORDER BY m.month_start;
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
WITH RECURSIVE category_tree AS (
    -- Anchor: root categories
    SELECT id, name, parent_id, 0 AS depth
    FROM categories
    WHERE parent_id IS NULL

    UNION ALL

    -- Recursive step: child categories
    SELECT c.id, c.name, c.parent_id, t.depth + 1
    FROM categories AS c
    JOIN category_tree AS t ON c.parent_id = t.id
    WHERE t.depth < 20
)
SELECT id, name, depth
FROM category_tree
ORDER BY depth, name;
```

The `WHERE t.depth < 20` guard prevents runaway recursion if a cycle exists in `parent_id`.

</details>
