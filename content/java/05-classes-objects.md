---
title: "10. Classes & Objects"
order: 10
readTime: "4 min"
level: "Beginner"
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

```diagram
{
  "type": "memory",
  "title": "Stack Object Reference vs. Heap Object Instance",
  "caption": "Local variable acc lives on the thread stack and stores a memory reference pointing to the BankAccount object allocated on the heap.",
  "regions": [
    {
      "name": "Thread Stack (main)",
      "cells": [
        { "id": "acc", "addr": "slot 0", "label": "BankAccount acc", "value": "0x7A40", "tone": "amber" },
        { "id": "amt", "addr": "slot 1", "label": "double deposit", "value": "50.0", "tone": "default" }
      ]
    },
    {
      "name": "Shared Heap",
      "cells": [
        { "id": "obj", "addr": "0x7A40", "label": "BankAccount", "value": "owner=\"Asha\"", "tone": "accent" },
        { "id": "bal", "addr": "0x7A48", "label": "balance", "value": "150.00", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "acc", "to": "obj", "label": "refers to" }
  ]
}
```

## Watch Out: Missing `equals()` and `hashCode()` Pairs

If you override `equals()` on a custom class so two objects with matching IDs are equal, **always override `hashCode()` too**—otherwise `HashSet` and `HashMap` will fail to find equal objects! (Better yet, use Java `record` when modeling immutable data.)

## Key Takeaways

- **Encapsulation** hides `private` fields behind validated constructors and methods so object invariants (such as non-negative balances) can never be bypassed.
- Stack variables store **references** to objects allocated on the **heap**, while `static` members belong to the class rather than any single instance.
- Mark immutable fields `private final` and enforce validation inside constructors so invalid objects cannot even be constructed.
- Whenever you override `equals()`, always override `hashCode()` using the exact same identifying fields so hash-based collections work reliably.

## Related Chapters

- [09. Methods & Overloading](/book/java/04-methods)
- [12. Inheritance & Interfaces](/book/java/06-inheritance-interfaces)
- [13. Inheritance in Depth](/book/java/inheritance-in-depth)

## Practice

1. Create a `Book` class with `private final` fields `title`, `author`, `pages`, validation in the constructor, and a custom `@Override toString()`.
2. Add a `static int totalCreated` counter that increments in the constructor each time a `Book` is instantiated.
3. Explain why `final` on a reference field prevents reassigning the field, yet an internal `ArrayList` can still be mutated unless wrapped defensively.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Validate invariants in the constructor before assigning `private final` fields:

```java
public class Book {
    private final String title;
    private final String author;
    private final int pages;

    public Book(String title, String author, int pages) {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("Title required");
        if (pages <= 0) throw new IllegalArgumentException("Pages must be positive");
        this.title = title;
        this.author = author;
        this.pages = pages;
    }

    @Override
    public String toString() {
        return "Book{title='%s', author='%s', pages=%d}".formatted(title, author, pages);
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Declare `private static int totalCreated = 0;` on the class, increment it inside the constructor, and expose a `static` getter:

```java
private static int totalCreated = 0;

public Book(String title, String author, int pages) {
    // validation & field assignments...
    totalCreated++;
}

public static int getTotalCreated() {
    return totalCreated;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`final` on a reference field (`private final List<String> tags = new ArrayList<>();`) only locks the **reference variable** so `this.tags = otherList;` is disallowed. The heap `ArrayList` it points to remains mutable (`tags.add("x")`), so return `List.copyOf(tags)` from getters and copy incoming lists in the constructor (`List.copyOf(input)`).

</details>
