---
title: "11. Subqueries & Common Table Expressions (CTEs)"
order: 11
readTime: "8 min"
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

## Practice

1. Rewrite a `WHERE id IN (SELECT customer_id FROM orders WHERE ...)` query using `EXISTS` instead.
2. Build a two-step CTE that computes monthly revenue first, then selects only months beating the overall monthly average.
3. Write a recursive CTE starting at a root category (`parent_id IS NULL`) that outputs every descendant category with its `depth` level.
