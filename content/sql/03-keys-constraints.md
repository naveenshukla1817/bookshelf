---
title: "03. Primary Keys, Foreign Keys & Constraints"
order: 3
readTime: "8 min"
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

## Practice

1. Write `CREATE TABLE departments` and `CREATE TABLE employees` where each employee belongs to a department via `REFERENCES departments(id)` and has a `CHECK (salary > 0)` constraint.
2. Explain when you would choose `ON DELETE CASCADE` versus `ON DELETE RESTRICT` for `order_items` referencing `orders`.
3. In SQLite, turn on `PRAGMA foreign_keys = ON;` and verify that inserting an employee with a non-existent `department_id` throws a `FOREIGN KEY constraint failed` error.
