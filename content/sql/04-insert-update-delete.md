---
title: "04. Inserting, Updating & Deleting Safely"
order: 4
readTime: "4 min"
level: "Beginner"
---

# Inserting, Updating & Deleting Safely

How does a single forgotten `WHERE` clause turn a routine cleanup into a resume-generating outage—and what two-step habit makes destructive writes virtually impossible to botch?

## The Mental Model: Measure Twice, Mutate Once

Reads (`SELECT`) are harmless; writes (`INSERT`, `UPDATE`, `DELETE`) permanently alter state. Treat every `UPDATE` or `DELETE` like a surgical incision: preview the exact rows you will touch with a `SELECT` first, verify the row count, and only then swap `SELECT *` for `UPDATE` or `DELETE`.

## Inserting Rows (`INSERT INTO ... RETURNING`)

Always list column names explicitly in `INSERT INTO` so future schema changes never shift values into the wrong columns. Both PostgreSQL and modern SQLite (3.35+) support `RETURNING` to hand back generated IDs or timestamps in one round trip.

```sql
-- Insert one or multiple rows and inspect generated IDs immediately
INSERT INTO customers (email, full_name, age)
VALUES
    ('asha@example.com', 'Asha Rao', 28),
    ('liam@example.com', 'Liam Chen', 34)
RETURNING id, email;
```

Want to insert only if the row isn't already there? Use `ON CONFLICT` (upsert):

```sql
INSERT INTO customers (email, full_name, age)
VALUES ('asha@example.com', 'Asha Rao', 29)
ON CONFLICT (email) DO UPDATE
SET age = EXCLUDED.age;
```

## Updating Specific Rows (`UPDATE`)

An `UPDATE` changes existing rows matching the `WHERE` predicate. Notice how you can compute new values from current column values atomically:

```sql
-- Step 1: Preview affected rows first!
SELECT id, sku, price FROM products WHERE category = 'books';

-- Step 2: Apply a 10% discount only to those rows
UPDATE products
SET price = ROUND(price * 0.90, 2)
WHERE category = 'books'
RETURNING id, sku, price;
```

## Deleting Rows (`DELETE`)

`DELETE FROM` removes matching rows—and without `WHERE`, it deletes **every single row** in the table.

```sql
-- Preview first
SELECT id, status FROM orders WHERE status = 'cancelled' AND total_cents = 0;

-- Delete only the verified subset
DELETE FROM orders
WHERE status = 'cancelled' AND total_cents = 0
RETURNING id;
```

For wiping an entire table intentionally in PostgreSQL, `TRUNCATE TABLE logs;` resets storage instantaneously without scanning row-by-row.

## Watch Out: Testing `UPDATE` / `DELETE` Without `WHERE`

Running `DELETE FROM users;` or `UPDATE users SET role = 'guest';` without a `WHERE` clause succeeds with zero warnings! Always highlight and run a `SELECT ... WHERE ...` first, or wrap risky manual edits inside `BEGIN; ... ROLLBACK;` until you confirm the affected row count matches expectations.

## Key Takeaways

- Always name target columns explicitly in `INSERT INTO table (col1, col2)` and use `RETURNING` to retrieve generated IDs in a single round trip.
- Use `ON CONFLICT (...) DO UPDATE` (upserts) to insert or update rows idempotently without race-prone check-then-insert code.
- Preview affected rows with a `SELECT ... WHERE ...` query before converting it into an `UPDATE` or `DELETE`.
- Wrap risky ad-hoc mutations inside `BEGIN; ... ROLLBACK;` first to verify the exact row count before committing.

## Related Chapters

- [03. Primary Keys, Foreign Keys & Constraints](/book/sql/03-keys-constraints)
- [05. Querying Basics & Three-Valued NULL Logic](/book/sql/05-querying-where-nulls)
- [16. Transactions & ACID Properties](/book/sql/16-transactions-acid)

## Practice

1. Insert three rows into a `products` table in a single multi-row `INSERT ... RETURNING id, name` statement.
2. Write an `ON CONFLICT (sku) DO UPDATE` query that increments `stock_qty = products.stock_qty + EXCLUDED.stock_qty` when a duplicate SKU arrives.
3. Practice the two-step safety habit: write a `SELECT` with a `WHERE` clause targeting one product, verify it returns 1 row, and convert it into an `UPDATE` changing its price.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
INSERT INTO products (sku, name, price, stock_qty)
VALUES
    ('SKU-101', 'Mechanical Keyboard', 119.00, 15),
    ('SKU-102', 'USB-C Dock', 79.50, 30),
    ('SKU-103', 'Laptop Stand', 45.00, 50)
RETURNING id, name;
```

Multi-row `VALUES` inserts all three records in one statement and returns their generated `id`s immediately.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
INSERT INTO products (sku, name, price, stock_qty)
VALUES ('SKU-101', 'Mechanical Keyboard', 119.00, 10)
ON CONFLICT (sku) DO UPDATE
SET stock_qty = products.stock_qty + EXCLUDED.stock_qty
RETURNING id, sku, stock_qty;
```

`EXCLUDED` refers to the proposed row that caused the conflict (here adding `10` to the existing `stock_qty`). Requires a `UNIQUE` index or constraint on `sku`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
-- Step 1: Verify exactly 1 row matches
SELECT id, sku, price
FROM products
WHERE sku = 'SKU-101';

-- Step 2: Safely mutate only that verified row
UPDATE products
SET price = 109.00
WHERE sku = 'SKU-101'
RETURNING id, sku, price;
```

Running the `SELECT` first guarantees your `WHERE` predicate isn't too broad before any data changes.

</details>
