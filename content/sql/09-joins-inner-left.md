---
title: "09. Joins Visualized: INNER & LEFT JOIN"
order: 9
readTime: "8 min"
level: "Intermediate"
---

# Joins Visualized: INNER & LEFT JOIN

Why does joining `customers` to `orders` sometimes drop brand-new customers completely—or silently double-count your revenue if you join one level too deep?

## The Mental Model: Matching Cards Across Two Decks

Normalized databases split entities across separate tables so a customer's email isn't repeated on 50 order rows. A **`JOIN`** stitches those tables back together on the fly by matching a foreign key (`orders.customer_id`) to a primary key (`customers.id`).

- **`INNER JOIN`**: Keeps **only** pairs that match in both tables. Customers with zero orders disappear.
- **`LEFT JOIN`** (Left Outer Join): Keeps **every** row from the left table, attaching matching rows from the right table—or filling right-side columns with `NULL` if no match exists.

```
INNER JOIN:  [A ∩ B]       (strictly matching pairs)
LEFT JOIN:   [A] + matches (every A row preserved; unmatched B columns = NULL)
```

## `INNER JOIN` in Practice

Use `INNER JOIN` when an unlinked row makes no sense—like fetching line items with their product details:

```sql
SELECT
    o.id AS order_id,
    c.full_name,
    o.total_cents
FROM orders AS o
INNER JOIN customers AS c
    ON o.customer_id = c.id
WHERE o.status = 'paid';
```

Notice the short table aliases (`o`, `c`): they keep multi-table queries readable and prevent *"ambiguous column name: id"* errors.

## `LEFT JOIN` and Finding "Missing" Records

Use `LEFT JOIN` whenever you want zero-count rows—such as listing **all** customers alongside their order counts, including new signups with 0 orders:

```sql
SELECT
    c.id,
    c.full_name,
    COUNT(o.id) AS order_count,               -- counts non-NULL order IDs (0 if none!)
    COALESCE(SUM(o.total_cents), 0) AS spent_cents
FROM customers AS c
LEFT JOIN orders AS o
    ON o.customer_id = c.id
   AND o.status = 'paid'                      -- filter right table inside ON!
GROUP BY c.id, c.full_name;
```

Want to find customers who have **never** placed an order? Keep rows where `o.id IS NULL`:

```sql
SELECT c.id, c.email
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

## Watch Out: Filtering the Right Table in `WHERE` Breaks `LEFT JOIN`

If you put `WHERE o.status = 'paid'` on a `LEFT JOIN`, any unmatched customer has `o.status = NULL`—so `WHERE` drops them, silently turning your `LEFT JOIN` into an `INNER JOIN`! Put filters on the right-hand table inside the `ON` clause instead, as shown above. Also never omit the `ON` clause (`CROSS JOIN`), which multiplies every row in A by every row in B (Cartesian explosion).

## Practice

1. Write an `INNER JOIN` listing every `order_item` with its `product.name`, `quantity`, and line total (`quantity * unit_price`).
2. Write a `LEFT JOIN` showing every product and how many times it was ordered, ensuring unsold products show `0` instead of disappearing.
3. Find all products that have **never** appeared in `order_items` using a `LEFT JOIN ... WHERE oi.id IS NULL` anti-join.
