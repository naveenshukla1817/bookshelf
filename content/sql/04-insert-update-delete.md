---
title: "04. Inserting, Updating & Deleting Safely"
order: 4
readTime: "7 min"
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

## Practice

1. Insert three rows into a `products` table in a single multi-row `INSERT ... RETURNING id, name` statement.
2. Write an `ON CONFLICT (sku) DO UPDATE` query that increments `stock_qty = products.stock_qty + EXCLUDED.stock_qty` when a duplicate SKU arrives.
3. Practice the two-step safety habit: write a `SELECT` with a `WHERE` clause targeting one product, verify it returns 1 row, and convert it into an `UPDATE` changing its price.
