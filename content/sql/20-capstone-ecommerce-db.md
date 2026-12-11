---
title: "20. Capstone: E-Commerce & Analytics Database"
order: 20
readTime: "10 min"
level: "Advanced"
---

# Capstone: E-Commerce & Analytics Database

How do schemas, constraints, indexes, ACID transactions, CTEs, and window functions lock together inside a real production e-commerce backend?

## The Mental Model: One System, End to End

A production database isn't isolated syntax tricks—it's a cohesive architecture. Normalized tables protect truth, indexes keep lookups sub-millisecond, transactions guard inventory during concurrent checkouts, and CTE + window queries power live revenue dashboards directly from the source of truth.

## 1. Normalized Schema & Strategic Indexes

```sql
CREATE TABLE users (
    id         INTEGER PRIMARY KEY,
    email      TEXT NOT NULL UNIQUE,
    full_name  TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id          INTEGER PRIMARY KEY,
    sku         TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents > 0),
    stock_qty   INTEGER NOT NULL CHECK (stock_qty >= 0)
);

CREATE TABLE orders (
    id          INTEGER PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status      TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled')),
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    order_id         INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id       INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity         INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0),
    PRIMARY KEY (order_id, product_id)
);

-- Fast customer order history + analytics filtering
CREATE INDEX idx_orders_user_date ON orders (user_id, created_at DESC);
CREATE INDEX idx_orders_paid_date ON orders (created_at) WHERE status = 'paid';
```

## 2. Transaction-Safe Checkout

When a user buys 2 units of product `10`, we lock stock, decrement atomically, create the order, and snapshot `unit_price_cents` in one ACID transaction:

```sql
BEGIN;

UPDATE products
SET stock_qty = stock_qty - 2
WHERE id = 10 AND stock_qty >= 2
RETURNING price_cents; -- verify 1 row updated in app; ROLLBACK if 0 rows!

INSERT INTO orders (id, user_id, status, total_cents)
VALUES (5001, 42, 'paid', 2 * 2999);

INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
VALUES (5001, 10, 2, 2999);

COMMIT;
```

## 3. CTE + Window Analytics Dashboard

Rank the top-selling products per category alongside each product's share of category revenue:

```sql
WITH product_sales AS (
    SELECT
        p.category,
        p.name,
        SUM(oi.quantity * oi.unit_price_cents) AS revenue_cents
    FROM order_items AS oi
    JOIN orders   AS o ON o.id = oi.order_id AND o.status = 'paid'
    JOIN products AS p ON p.id = oi.product_id
    GROUP BY p.category, p.name
)
SELECT
    category,
    name,
    revenue_cents / 100.0 AS revenue_usd,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue_cents DESC) AS category_rank,
    ROUND(
        revenue_cents * 100.0 / NULLIF(SUM(revenue_cents) OVER (PARTITION BY category), 0),
        1
    ) AS pct_of_category
FROM product_sales
ORDER BY category, category_rank;
```

## Watch Out: Computing Order Totals Exclusively From Client Input

Never trust a `total_cents` sent from a browser checkout form! Always compute line totals from `products.price_cents` inside the database transaction and verify inventory (`stock_qty >= qty`) atomically before committing.

## Practice

1. Load the schema above into SQLite or PostgreSQL, seed 3 users, 4 products, and 5 orders, and run the analytics query.
2. Extend the schema with a `payments(id, order_id, provider_ref, status, paid_at)` table enforcing `UNIQUE (provider_ref)` for idempotent webhook handling.
3. Write a CTE + `LAG()` query showing month-over-month paid revenue growth percentage across all orders.
