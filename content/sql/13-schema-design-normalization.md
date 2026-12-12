---
title: "13. Database Design & Normalization"
order: 13
readTime: "5 min"
level: "Intermediate"
---

# Database Design & Normalization

Why does storing `"Alice, bob@mail.com, Shoes, Hats"` in a single row turn every price update or inventory check into a fragile nightmare—and how far should you actually normalize?

## The Mental Model: One Fact, One Place

**Normalization** means organizing tables so every non-key fact is stored **once**. If a customer changes their email, you update one cell in `customers`—not 400 rows in `orders`. Duplicated facts drift out of sync (update anomalies); cramming unrelated facts together prevents storing one without the other (insert/delete anomalies).

## The Three Normal Forms (Practical Intuition)

- **1NF (Atomic Values & No Repeating Groups)**: Every cell holds a single value—no comma-separated lists like `tags = 'sql,db,web'`, and no `item1, item2, item3` columns.
- **2NF (Whole-Key Dependency)**: In tables with a composite primary key `(order_id, product_id)`, every non-key column must depend on the *entire* key (`quantity`), not just half of it (`product_name` belongs in `products`).
- **3NF (Nothing But the Key)**: Non-key columns shouldn't depend on other non-key columns (`customer_zip -> customer_city` belongs in a lookup or separate entity if normalized strictly, and never store derived `order_total` if line items already determine it—unless intentionally cached).

## Modeling Relationships: `1:N` vs. `M:N` Junction Tables

- **One-to-Many (`1:N`)**: One customer has many orders. Put `customer_id` foreign key on the "many" table (`orders`).
- **Many-to-Many (`M:N`)**: One order has many products, and one product appears in many orders. Create a **junction (bridge) table**:

```sql
CREATE TABLE order_items (
    order_id         INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id       INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity         INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
    PRIMARY KEY (order_id, product_id)
);
```

Notice `unit_price_cents` lives on `order_items` intentionally: even though `products.price` exists, prices change over time—an invoice must snapshot what the customer *paid that day*!

## When Intentional Denormalization Helps

Normalize to 3NF by default, then denormalize **only** after measuring a bottleneck:
- Snapshotting historical billing addresses or `unit_price_cents` on orders (required for correctness, not even denormalization).
- Caching `orders_count` or `total_cents` on a hot dashboard table when aggregating millions of rows per page load is too slow (kept consistent via triggers or transactions).

## Watch Out: Over-Normalizing Lookup Enums Into Tiny Joins

Don't blindly extract every low-cardinality string like `status ('pending', 'paid')` into a separate table unless statuses carry extra attributes. A `CHECK` constraint or native `ENUM` keeps queries fast without extra joins.

## Key Takeaways

- Normalization ("one fact, one place") eliminates update, insert, and delete anomalies by removing duplicated mutable attributes.
- **1NF** bans multi-value cells and repeating columns; **2NF** ties attributes to the full composite key; **3NF** removes transitive dependencies between non-key columns.
- Model `1:N` relationships with a foreign key on the "many" table, and `M:N` relationships with a junction table holding a composite primary key.
- Snapshot point-in-time historical facts (like `unit_price_cents` on `order_items` or shipping addresses) even when normalized references exist.

## Related Chapters

- [03. Primary Keys, Foreign Keys & Constraints](/book/sql/03-keys-constraints)
- [14. Views & Materialized Views](/book/sql/14-views-materialized)
- [20. Capstone: E-Commerce & Analytics Database](/book/sql/20-capstone-ecommerce-db)

## Practice

1. Spot the 1NF and 3NF violations in `student_enrollments(student_id, student_name, courses_csv, advisor_name, advisor_office)`.
2. Design a clean `M:N` schema (`articles`, `tags`, `article_tags`) with proper primary and foreign keys.
3. Identify two fields in an e-commerce `orders` table that *should* be snapshotted at purchase time instead of fetched live from `customers` or `products`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

- **1NF violation**: `courses_csv` stores a comma-separated list inside one cell instead of separate rows in a junction table.
- **2NF/3NF violations**: `student_name` depends only on `student_id` (not the enrollment); `advisor_office` depends transitively on `advisor_name` rather than the primary key.
- **Fix**: Split into `students(id, name, advisor_id)`, `advisors(id, name, office)`, `courses(id, title)`, and `enrollments(student_id, course_id)`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
CREATE TABLE articles (
    id    INTEGER PRIMARY KEY,
    title TEXT NOT NULL
);

CREATE TABLE tags (
    id   INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE
);

CREATE TABLE article_tags (
    article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    tag_id     INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, tag_id)
);
```

The composite `PRIMARY KEY (article_id, tag_id)` prevents tagging the same article with the same tag twice.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

1. **`unit_price_cents`** (on `order_items`): Product prices change over time; past receipts and accounting reports must preserve the exact price paid at checkout.
2. **`shipping_address` / `billing_address`** (on `orders`): If a customer moves and updates their profile address next year, historical shipped orders must still record where the package was actually delivered.

</details>
