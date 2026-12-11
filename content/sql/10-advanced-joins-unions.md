---
title: "10. Advanced Joins: SELF, FULL & Set Ops"
order: 10
readTime: "8 min"
level: "Intermediate"
---

# Advanced Joins: SELF, FULL & Set Ops

How do you query an org chart where managers and employees live in the exact same table—or reconcile two payment ledgers to spot rows missing from either side?

## The Mental Model: Joins Widen Columns; Set Ops Stack Rows

A `JOIN` combines tables **horizontally** (adding columns from matched rows side-by-side). Set operations (`UNION`, `INTERSECT`, `EXCEPT`) combine queries **vertically** (stacking rows from compatible result sets on top of each other).

## `SELF JOIN`: Connecting a Table to Itself

When a table references itself—like `employees.manager_id -> employees.id` or nested `categories.parent_id`—you join the table to itself using two distinct aliases:

```sql
SELECT
    e.id,
    e.full_name AS employee,
    COALESCE(m.full_name, 'CEO / Top') AS manager
FROM employees AS e
LEFT JOIN employees AS m
    ON e.manager_id = m.id;
```

Without aliases `e` and `m`, SQL wouldn't know which copy of `employees` you mean.

## `FULL OUTER JOIN` and `RIGHT JOIN`

- **`RIGHT JOIN`** mirrors `LEFT JOIN` (keeps all right rows)—most teams rewrite it as a `LEFT JOIN` with swapped table order for consistency.
- **`FULL OUTER JOIN`** keeps **all** rows from both tables, filling missing sides with `NULL`—ideal for auditing two systems against each other.

```sql
-- Reconcile internal orders against payment gateway settlements
SELECT
    COALESCE(o.id, p.order_id) AS order_id,
    o.total_cents              AS expected_cents,
    p.settled_cents            AS settled_cents
FROM orders AS o
FULL OUTER JOIN gateway_payouts AS p
    ON o.id = p.order_id
WHERE o.id IS NULL OR p.order_id IS NULL OR o.total_cents != p.settled_cents;
```

## Set Operations: `UNION ALL` vs. `UNION`, `INTERSECT`, `EXCEPT`

Set operators stack two `SELECT` outputs that share the same number and compatible types of columns:

| Operator | Behavior | Performance |
|---|---|---|
| `UNION ALL` | Stacks all rows, keeping duplicates | Fast (no sorting/hashing) |
| `UNION` | Stacks rows and removes duplicates | Slower (runs distinct pass) |
| `INTERSECT` | Only rows appearing in **both** queries | Deduplicated |
| `EXCEPT` | Rows in the first query missing from the second | Deduplicated |

```sql
-- Combine active and archived leads without wasting time deduplicating
SELECT email, 'active' AS source FROM active_leads
UNION ALL
SELECT email, 'archive' AS source FROM archived_leads;
```

## Watch Out: Using `UNION` When You Meant `UNION ALL`

`UNION` without `ALL` performs an expensive hidden `DISTINCT` across every column of both queries. If the two datasets are already disjoint (like `'active'` vs. `'archive'`), always write `UNION ALL` to skip wasted sorting and preserve intentional duplicates.

## Practice

1. Write a `SELF JOIN` on a `categories(id, name, parent_id)` table that displays each subcategory alongside its parent category name.
2. Write a `FULL OUTER JOIN` comparing `expected_inventory` and `warehouse_counts` to surface any SKU mismatches or missing counts.
3. Stack `january_sales` and `february_sales` using `UNION ALL` with a literal `'Jan'`/`'Feb'` month column, and test what `EXCEPT` reveals between two user lists.
