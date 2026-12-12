---
title: "17. Concurrency, Isolation Levels & Locking"
order: 17
readTime: "5 min"
level: "Advanced"
---

# Concurrency, Isolation Levels & Locking

How can two customers simultaneously buy the very last concert ticket in stock even when both transactions check `stock_qty = 1` inside an `ACID` database?

## The Mental Model: Snapshots vs. Traffic Lights

To avoid making every user wait in single-file line, databases use **MVCC (Multi-Version Concurrency Control)**: readers see a consistent snapshot without blocking writers, and writers don't block readers. Yet two concurrent *writers* checking the same row (`stock_qty = 1`) under default isolation can both read `1` before either commits—overselling inventory to `-1`! You solve write races with **explicit locks**, **stricter isolation**, or **optimistic versioning**.

## Concurrency Anomalies & Isolation Levels

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Notes |
|---|---|---|---|---|
| `READ UNCOMMITTED` | Possible | Possible | Possible | PostgreSQL treats as `READ COMMITTED` |
| `READ COMMITTED` (PG Default) | Prevented | Possible | Possible | Fresh snapshot per statement |
| `REPEATABLE READ` | Prevented | Prevented | Prevented (in PG) | Consistent snapshot for whole tx |
| `SERIALIZABLE` | Prevented | Prevented | Prevented | Behaves as if run one-by-one (may retry!) |

- **Non-repeatable read**: Running the same `SELECT` twice in one transaction returns different values because another transaction committed in between.
- **Phantom read**: Re-running a `WHERE` query returns new matching rows inserted by another committed transaction.

## Preventing Overselling: `FOR UPDATE` vs. Optimistic Locking

**Pessimistic locking** (`SELECT ... FOR UPDATE`) puts a row-level lock on the product until your transaction commits:

```sql
BEGIN;

-- Lock this single product row so concurrent buyers wait their turn
SELECT stock_qty
FROM products
WHERE id = 101
FOR UPDATE;

UPDATE products
SET stock_qty = stock_qty - 1
WHERE id = 101 AND stock_qty >= 1;

COMMIT;
```

**Optimistic locking** avoids holding locks across slow steps by checking a `version` column in `WHERE`:

```sql
-- Read version = 7 earlier, now update ONLY if nobody changed it since
UPDATE products
SET stock_qty = stock_qty - 1,
    version   = version + 1
WHERE id = 101 AND version = 7 AND stock_qty >= 1;
-- If 0 rows affected, another request won the race -> retry or inform user!
```

## Watch Out: Deadlocks From Out-of-Order Locking

If Transaction A locks row `1` then requests row `2`, while Transaction B locks row `2` then requests row `1`, both wait forever—a **deadlock**. Databases detect deadlocks automatically and kill one transaction. Prevent them by always locking multiple rows in a consistent sorted order (`ORDER BY id ASC FOR UPDATE`).

## Key Takeaways

- **MVCC** lets readers and writers run concurrently without blocking each other, but check-then-update races still require explicit locking or atomic conditional updates.
- Stricter isolation levels (`REPEATABLE READ`, `SERIALIZABLE`) eliminate non-repeatable and phantom reads, though `SERIALIZABLE` requires application retry loops on serialization failures.
- **Pessimistic locking** (`SELECT ... FOR UPDATE`) serializes access to hot rows, whereas **optimistic locking** (`WHERE version = $expected`) detects conflicts without holding locks.
- Always lock multiple rows in a deterministic sorted order (`ORDER BY id ASC`) to prevent deadlocks.

## Related Chapters

- [16. Transactions & ACID Properties](/book/sql/16-transactions-acid)
- [18. Schema Migrations & Safe Evolution](/book/sql/18-migrations-seeding)
- [20. Capstone: E-Commerce & Analytics Database](/book/sql/20-capstone-ecommerce-db)

## Practice

1. Open two terminal sessions against PostgreSQL/SQLite and simulate how `READ COMMITTED` behaves while one session updates a row before committing.
2. Rewrite a ticket-booking transaction using `SELECT ... FOR UPDATE` so two concurrent checkouts cannot oversell the final seat.
3. Implement an optimistic update query using a `version` integer column and describe how the application handles `0 rows updated`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

In Session A, run `BEGIN; UPDATE products SET price = 99 WHERE id = 1;` (do **not** commit yet). In Session B under `READ COMMITTED`, `SELECT price FROM products WHERE id = 1;` still sees the **old** committed price (no dirty reads). Once Session A runs `COMMIT;`, running the exact same `SELECT` again in Session B immediately returns `99` (a non-repeatable read, which `REPEATABLE READ` would prevent).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
BEGIN;

SELECT available_seats
FROM events
WHERE id = 42
FOR UPDATE;

UPDATE events
SET available_seats = available_seats - 1
WHERE id = 42 AND available_seats >= 1
RETURNING available_seats;

COMMIT;
```

The second concurrent checkout blocks at `SELECT ... FOR UPDATE` until the first transaction commits, then sees `available_seats = 0` and safely fails the booking instead of overselling.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```sql
UPDATE products
SET stock_qty = stock_qty - 1,
    version   = version + 1
WHERE id = 101
  AND version = 7
  AND stock_qty >= 1;
```

If `0` rows are updated, either another transaction already bumped `version` (stale read) or `stock_qty` hit `0`. The application either re-reads the fresh row and retries (with a bounded retry count + backoff) or returns a `409 Conflict` / "item sold out" message to the user.

</details>
