---
title: "05. Classes & Objects"
order: 5
readTime: "11 min"
level: "Intermediate"
---

# Classes & Objects

Why do well-engineered Java classes mark almost every field `private` instead of letting external code read and change `account.balance = -500` directly?

## The Mental Model: Encapsulation Protects Invariants

**Encapsulation** keeps an object's internal state valid by hiding raw fields (`private`) behind controlled constructors and methods (`public`). If balance must never go negative, checking inside `withdraw()` guarantees no caller anywhere in the codebase can corrupt it!

```java
public class BankAccount {
    private final String owner;  // immutable after constructor!
    private double balance;

    public BankAccount(String owner, double initialBalance) {
        if (initialBalance < 0) {
            throw new IllegalArgumentException("Initial balance cannot be negative");
        }
        this.owner = owner;
        this.balance = initialBalance;
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        this.balance += amount;
    }

    public double getBalance() { return balance; }
    public String getOwner() { return owner; }

    @Override
    public String toString() {
        return "BankAccount{owner='%s', balance=%.2f}".formatted(owner, balance);
    }
}
```

## `static` Members vs. Instance Members

- **Instance fields/methods** belong to each individual object (`acc1.getBalance()`).
- **`static` fields/methods** belong to the **class itself**—shared across all instances (constants like `Math.PI` or factory methods like `List.of(...)`).

## Watch Out: Missing `equals()` and `hashCode()` Pairs

If you override `equals()` on a custom class so two objects with matching IDs are equal, **always override `hashCode()` too**—otherwise `HashSet` and `HashMap` will fail to find equal objects! (Better yet, use Java `record` when modeling immutable data.)

## Practice

1. Create a `Book` class with `private final` fields `title`, `author`, `pages`, validation in the constructor, and a custom `@Override toString()`.
2. Add a `static int totalCreated` counter that increments in the constructor each time a `Book` is instantiated.
3. Explain why `final` on a reference field prevents reassigning the field, yet an internal `ArrayList` can still be mutated unless wrapped defensively.
