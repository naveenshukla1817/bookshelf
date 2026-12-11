---
title: "17. Concurrency, Isolation Levels & Locking"
order: 17
readTime: "9 min"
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

## Practice

1. Open two terminal sessions against PostgreSQL/SQLite and simulate how `READ COMMITTED` behaves while one session updates a row before committing.
2. Rewrite a ticket-booking transaction using `SELECT ... FOR UPDATE` so two concurrent checkouts cannot oversell the final seat.
3. Implement an optimistic update query using a `version` integer column and describe how the application handles `0 rows updated`.
