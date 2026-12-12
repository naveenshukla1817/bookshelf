---
title: "20. Capstone: E-Commerce & Analytics Database"
order: 20
readTime: "6 min"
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

## Key Takeaways

- Production schemas combine normalized entities (`users`, `products`, `orders`, `order_items`), `CHECK` invariants, and intentional price snapshots (`unit_price_cents`).
- Targeted composite and partial indexes (`(user_id, created_at DESC)`, `WHERE status = 'paid'`) keep customer histories and dashboards fast without over-indexing.
- Checkout mutations belong inside atomic `BEGIN ... COMMIT` transactions that verify `stock_qty >= qty` before inserting orders.
- CTEs paired with window functions (`DENSE_RANK()`, `SUM() OVER`, `LAG()`) power rich analytics directly from live transactional tables.

## Related Chapters

- [12. Window Functions Mastery](/book/sql/12-window-functions)
- [16. Transactions & ACID Properties](/book/sql/16-transactions-acid)
- [19. Security & Application Integration](/book/sql/19-sql-injection-app-integration)

## Practice

1. Load the schema above into SQLite or PostgreSQL, seed 3 users, 4 products, and 5 orders, and run the analytics query.
2. Extend the schema with a `payments(id, order_id, provider_ref, status, paid_at)` table enforcing `UNIQUE (provider_ref)` for idempotent webhook handling.
3. Write a CTE + `LAG()` query showing month-over-month paid revenue growth percentage across all orders.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
INSERT INTO users (id, email, full_name) VALUES
    (1, 'asha@shop.dev', 'Asha Rao'),
    (2, 'liam@shop.dev', 'Liam Chen'),
    (3, 'maya@shop.dev', 'Maya Lin');

INSERT INTO products (id, sku, name, category, price_cents, stock_qty) VALUES
    (10, 'KB-01', 'Mech Keyboard', 'peripherals', 12000, 20),
    (11, 'MS-02', 'Ergonomic Mouse', 'peripherals', 6500, 35),
    (12, 'HD-03', 'USB-C Hub', 'cables', 4500, 50),
    (13, 'CB-04', 'Braided Cable', 'cables', 1500, 100);

INSERT INTO orders (id, user_id, status, total_cents) VALUES
    (101, 1, 'paid', 18500),
    (102, 2, 'paid', 12000),
    (103, 1, 'paid', 4500),
    (104, 3, 'paid', 3000),
    (105, 2, 'cancelled', 6500);

INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES
    (101, 10, 1, 12000), (101, 11, 1, 6500),
    (102, 10, 1, 12000), (103, 12, 1, 4500),
    (104, 13, 2, 1500),  (105, 11, 1, 6500);
```

Running the Chapter 20 analytics query on this dataset ranks `Mech Keyboard` #1 in `peripherals` (`78.7%` share) and `USB-C Hub` #1 in `cables` (`60.0%` share).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
CREATE TABLE payments (
    id           INTEGER PRIMARY KEY,
    order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    provider_ref TEXT NOT NULL UNIQUE,
    status       TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed')),
    paid_at      TIMESTAMPTZ
);
```

Enforcing `UNIQUE (provider_ref)` guarantees that duplicate payment gateway webhooks cannot record the same charge twice (`ON CONFLICT (provider_ref) DO NOTHING`).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
WITH monthly_rev AS (
    SELECT
        DATE_TRUNC('month', created_at) AS month_start,
        SUM(total_cents)                AS revenue_cents
    FROM orders
    WHERE status = 'paid'
    GROUP BY DATE_TRUNC('month', created_at)
),
with_prev AS (
    SELECT
        month_start,
        revenue_cents,
        LAG(revenue_cents) OVER (ORDER BY month_start) AS prev_revenue_cents
    FROM monthly_rev
)
SELECT
    month_start,
    revenue_cents / 100.0 AS revenue_usd,
    ROUND(
        (revenue_cents - prev_revenue_cents) * 100.0 / NULLIF(prev_revenue_cents, 0),
        1
    ) AS mom_growth_pct
FROM with_prev
ORDER BY month_start;
```

</details>
