---
title: "16. Transactions & ACID Properties"
order: 16
readTime: "5 min"
level: "Advanced"
---

# Transactions & ACID Properties

What happens if your server crashes right after debiting $500 from Alice's bank account and one millisecond *before* crediting Bob's account—and how does SQL guarantee that half-finished money transfers never exist?

## The Mental Model: An All-or-Nothing Sealed Envelope

Without a transaction, every `UPDATE` commits immediately. If step 1 succeeds and step 2 crashes, $500 vanishes into thin air. Wrapping multiple statements inside `BEGIN; ... COMMIT;` puts them in a sealed envelope: either **every** statement succeeds permanently, or `ROLLBACK` erases all of them as if nothing ever happened.

## `BEGIN`, `COMMIT`, and `ROLLBACK` in Action

Consider transferring $500 (50,000 cents) from account 1 to account 2:

```diagram
{
  "type": "flow",
  "title": "ACID Transaction BEGIN -> COMMIT / ROLLBACK Flow",
  "caption": "Every statement inside BEGIN executes inside an isolated envelope; only COMMIT flushes changes to the Write-Ahead Log, while any error triggers ROLLBACK to undo all steps.",
  "nodes": [
    { "id": "begin", "label": "BEGIN", "sub": "Open transaction", "tone": "default" },
    { "id": "debit", "label": "Debit Account 1", "sub": "UPDATE -50000", "tone": "amber" },
    { "id": "credit", "label": "Credit Account 2", "sub": "UPDATE +50000", "tone": "amber" },
    { "id": "check", "label": "Check Rules", "sub": "Constraints valid?", "tone": "accent" },
    { "id": "end", "label": "COMMIT / ROLLBACK", "sub": "WAL flush or undo", "tone": "emerald" }
  ],
  "edges": ["tx open", "in lock", "verify", "pass / fail"]
}
```

```sql
BEGIN;

-- Step 1: Debit sender only if sufficient funds exist
UPDATE accounts
SET balance_cents = balance_cents - 50000
WHERE id = 1 AND balance_cents >= 50000;

-- Step 2: Credit receiver
UPDATE accounts
SET balance_cents = balance_cents + 50000
WHERE id = 2;

-- If everything checks out, make both changes permanent:
COMMIT;
-- (Or run ROLLBACK; if anything looked wrong!)
```

Inside a transaction, you can also set a partial checkpoint with `SAVEPOINT`:

```sql
BEGIN;
INSERT INTO orders (customer_id, total_cents) VALUES (1, 2500);
SAVEPOINT after_order;
-- Try applying an optional promo code; roll back just that step if invalid
ROLLBACK TO SAVEPOINT after_order;
COMMIT;
```

## The Four ACID Guarantees

| Property | Meaning | Real-World Example |
|---|---|---|
| **Atomicity** | All statements succeed or all fail together | Debit + credit never leaves half a transfer |
| **Consistency** | Valid state before -> valid state after | `CHECK (balance_cents >= 0)` never violated |
| **Isolation** | Concurrent transactions don't corrupt each other | Two buyers can't read stale stock simultaneously |
| **Durability** | Committed data survives power loss (WAL) | Crash right after `COMMIT` keeps the transfer |

Durability works via a **Write-Ahead Log (WAL)**: before reporting `COMMIT` success, the database flushes the change record sequentially to disk so it can replay and recover cleanly after any crash.

## Watch Out: Leaving Transactions Open (`IDLE in Transaction`)

If application code calls `BEGIN`, hits an unhandled exception, and forgets to call `ROLLBACK`, the connection stays stuck `idle in transaction`—holding locks that block other writers and stalling PostgreSQL's `VACUUM` cleanup! Always wrap transactions in `try / except / finally` blocks (or a context manager) that auto-rollbacks on error.

## Key Takeaways

- Transactions group multiple reads and writes into an all-or-nothing unit using `BEGIN`, `COMMIT`, and `ROLLBACK`.
- **ACID** stands for **Atomicity** (all or nothing), **Consistency** (constraints remain valid), **Isolation** (concurrent transactions don't corrupt state), and **Durability** (persisted via WAL).
- Use `SAVEPOINT` to roll back a risky sub-step without discarding the entire outer transaction.
- Always guarantee `ROLLBACK` on errors in application code so connections never sit `idle in transaction` holding locks.

## Related Chapters

- [04. Inserting, Updating & Deleting Safely](/book/sql/04-insert-update-delete)
- [17. Concurrency, Isolation Levels & Locking](/book/sql/17-concurrency-isolation-locks)
- [08. Database Repositories (REST APIs)](/book/rest-apis/08-database-repositories)

## Practice

1. Write a transaction that creates an `orders` row and decrements `products.stock_qty`—and rolls back if `stock_qty` would drop below `0`.
2. Test `BEGIN; DELETE FROM products; SELECT COUNT(*) FROM products; ROLLBACK;` in your local shell to see uncommitted changes vanish safely.
3. Explain how PostgreSQL's Write-Ahead Log (WAL) preserves Durability without rewriting entire data pages on every `COMMIT`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```sql
BEGIN;

UPDATE products
SET stock_qty = stock_qty - 2
WHERE id = 10 AND stock_qty >= 2;

-- Application checks rows affected: if 0, run ROLLBACK; otherwise continue:
INSERT INTO orders (customer_id, status, total_cents)
VALUES (1, 'paid', 5998);

COMMIT;
```

Pairing `AND stock_qty >= 2` with a `CHECK (stock_qty >= 0)` constraint guarantees inventory never goes negative; if 0 rows update or any statement errors, the app issues `ROLLBACK;`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```sql
BEGIN;
DELETE FROM products;
SELECT COUNT(*) FROM products;  -- Returns 0 inside your session!
ROLLBACK;
SELECT COUNT(*) FROM products;  -- All original rows are still intact!
```

Before `COMMIT`, changes live only in your transaction's visibility context and undo/redo logs, so `ROLLBACK` restores the previous state instantaneously.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Randomly updating scattered 8 KB table and index data pages on every `COMMIT` would require slow random disk I/O. Instead, PostgreSQL appends a compact sequential record of the change to the **Write-Ahead Log (WAL)** and `fsync`s it to disk before returning `COMMIT` success. Dirty data pages in RAM can then be flushed lazily later; if power fails, PostgreSQL replays the WAL on startup to recover every committed transaction.

</details>
