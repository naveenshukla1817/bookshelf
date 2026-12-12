---
title: "03. Primary Keys, Foreign Keys & Constraints"
order: 3
readTime: "5 min"
level: "Beginner"
---

# Primary Keys, Foreign Keys & Constraints

How can a database physically stop you from creating an order for a customer who doesn't exist—or deleting a user while their unpaid invoices are still open?

## The Mental Model: Guardrails Built Into the Road

Application code has bugs, scripts get interrupted, and multiple services write to the same database. **Constraints** move data-integrity rules out of scattered application `if`-statements and straight into the storage engine. If an insert or update violates a constraint, the database rejects the entire operation immediately.

## `PRIMARY KEY` and `UNIQUE`: Identity vs. Uniqueness

Every table should have a **`PRIMARY KEY`**—a column (or combination of columns) that uniquely identifies every row and cannot be `NULL`. Meanwhile, **`UNIQUE`** prevents duplicate values in other columns like `email` or `sku`.

```sql
CREATE TABLE customers (
    -- PostgreSQL: GENERATED ALWAYS AS IDENTITY; SQLite: INTEGER PRIMARY KEY
    id         INTEGER PRIMARY KEY,
    email      TEXT NOT NULL UNIQUE,
    full_name  TEXT NOT NULL,
    age        INTEGER CHECK (age >= 13)
);
```

Notice `CHECK (age >= 13)`: a `CHECK` constraint enforces any boolean rule across one or more columns (like `price > 0` or `end_date >= start_date`).

## `FOREIGN KEY ... REFERENCES`: Linking Tables Safely

A **foreign key** declares that a column in a child table (`orders.customer_id`) must match an existing primary key in a parent table (`customers.id`). This guarantees **referential integrity**—no orphan orders pointing to phantom customers.

```diagram
{
  "type": "graph",
  "title": "Relational Primary Key -> Foreign Key Schema",
  "caption": "Parent primary keys (PK) anchor child foreign keys (FK). Referential integrity prevents creating order or line-item rows pointing to non-existent parents.",
  "nodes": [
    { "id": "customers", "label": "customers", "sub": "PK: id, UNIQUE email", "x": 130, "y": 50, "tone": "accent" },
    { "id": "orders", "label": "orders", "sub": "PK: id, FK: customer_id", "x": 395, "y": 50, "tone": "amber" },
    { "id": "products", "label": "products", "sub": "PK: id, UNIQUE sku", "x": 130, "y": 165, "tone": "default" },
    { "id": "items", "label": "order_items", "sub": "FK: order_id, product_id", "x": 395, "y": 165, "tone": "emerald" }
  ],
  "edges": [
    { "from": "customers", "to": "orders", "label": "1:N", "directed": true, "tone": "amber" },
    { "from": "orders", "to": "items", "label": "1:N", "directed": true, "tone": "accent" },
    { "from": "products", "to": "items", "label": "1:N", "directed": true, "tone": "default" }
  ]
}
```

```sql
CREATE TABLE orders (
    id           INTEGER PRIMARY KEY,
    customer_id  INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    total_cents  INTEGER NOT NULL CHECK (total_cents >= 0),
    status       TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled'))
);
```

## `ON DELETE CASCADE` vs. `ON DELETE RESTRICT`

What happens when someone deletes a parent row from `customers`? You choose the policy on the foreign key:

| Policy | Behavior When Parent Is Deleted | Best Used For |
|---|---|---|
| `RESTRICT` / `NO ACTION` | Blocks the delete with an error if child rows exist | Financial records (`orders`, `payments`) |
| `CASCADE` | Automatically deletes all matching child rows | Tightly owned children (`post_comments`, `session_tokens`) |
| `SET NULL` | Keeps child rows and sets foreign key to `NULL` | Optional links (`assigned_user_id` on tasks) |

```sql
-- Deleting a blog post automatically cleans up its comments
CREATE TABLE comments (
    id       INTEGER PRIMARY KEY,
    post_id  INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    body     TEXT NOT NULL
);
```

## Watch Out: SQLite Foreign Keys Are Off by Default

Unlike PostgreSQL, SQLite parses `FOREIGN KEY` clauses without enforcing them unless you enable them per connection! Always run `PRAGMA foreign_keys = ON;` right after opening a SQLite connection—otherwise orphan rows will slip through silently.

## Key Takeaways

- `PRIMARY KEY` uniquely identifies every row and forbids `NULL`; `UNIQUE` prevents duplicate values in secondary columns like `email`.
- `CHECK` constraints enforce domain invariants (such as `salary > 0` or valid enum statuses) inside the database engine regardless of which app writes to it.
- `FOREIGN KEY ... REFERENCES` guarantees referential integrity, with `ON DELETE RESTRICT`, `CASCADE`, or `SET NULL` controlling parent deletions.
- In SQLite, you must run `PRAGMA foreign_keys = ON;` on every connection for foreign key checks to execute.

## Related Chapters

- [02. Creating Tables & Data Types](/book/sql/02-creating-tables-types)
- [09. Joins Visualized: INNER & LEFT JOIN](/book/sql/09-joins-inner-left)
- [13. Database Design & Normalization](/book/sql/13-schema-design-normalization)

## Practice

1. Write `CREATE TABLE departments` and `CREATE TABLE employees` where each employee belongs to a department via `REFERENCES departments(id)` and has a `CHECK (salary > 0)` constraint.
2. Explain when you would choose `ON DELETE CASCADE` versus `ON DELETE RESTRICT` for `order_items` referencing `orders`.
3. In SQLite, turn on `PRAGMA foreign_keys = ON;` and verify that inserting an employee with a non-existent `department_id` throws a `FOREIGN KEY constraint failed` error.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
CREATE TABLE departments (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE employees (
    id            INTEGER PRIMARY KEY,
    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    full_name     TEXT NOT NULL,
    salary        NUMERIC(10, 2) NOT NULL CHECK (salary > 0)
);
```

`departments` must be created first so `employees.department_id` can reference `departments(id)`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Choose `ON DELETE CASCADE` when line items have no meaning without their parent order (for example, deleting an abandoned draft `orders` row should automatically clean up its `order_items`). Choose `ON DELETE RESTRICT` when `orders` represent permanent financial records—blocking accidental deletion if any `order_items` exist (in which case you soft-cancel via `status = 'cancelled'` instead of `DELETE`).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
PRAGMA foreign_keys = ON;

-- Assuming department id 999 does not exist:
INSERT INTO employees (department_id, full_name, salary)
VALUES (999, 'Maya Lin', 85000.00);
-- Error: FOREIGN KEY constraint failed
```

Without `PRAGMA foreign_keys = ON;`, SQLite would allow `department_id = 999` to succeed silently.

</details>
