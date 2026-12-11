---
title: "16. Transactions & ACID Properties"
order: 16
readTime: "8 min"
level: "Advanced"
---

# Transactions & ACID Properties

What happens if your server crashes right after debiting $500 from Alice's bank account and one millisecond *before* crediting Bob's account—and how does SQL guarantee that half-finished money transfers never exist?

## The Mental Model: An All-or-Nothing Sealed Envelope

Without a transaction, every `UPDATE` commits immediately. If step 1 succeeds and step 2 crashes, $500 vanishes into thin air. Wrapping multiple statements inside `BEGIN; ... COMMIT;` puts them in a sealed envelope: either **every** statement succeeds permanently, or `ROLLBACK` erases all of them as if nothing ever happened.

## `BEGIN`, `COMMIT`, and `ROLLBACK` in Action

Consider transferring $500 (50,000 cents) from account 1 to account 2:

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

## Practice

1. Write a transaction that creates an `orders` row and decrements `products.stock_qty`—and rolls back if `stock_qty` would drop below `0`.
2. Test `BEGIN; DELETE FROM products; SELECT COUNT(*) FROM products; ROLLBACK;` in your local shell to see uncommitted changes vanish safely.
3. Explain how PostgreSQL's Write-Ahead Log (WAL) preserves Durability without rewriting entire data pages on every `COMMIT`.
