---
title: "11. Enums, EnumSet & EnumMap"
order: 11
readTime: "4 min"
level: "Intermediate"
---

# Enums, EnumSet & EnumMap

Why are raw string constants like `"PENDING"` or `int STATUS_PAID = 2` a bug factory—and how do `EnumSet` and `EnumMap` pack enum lookups into single CPU bitmasks and flat arrays?

## The Mental Model: Fixed Sets of Real Objects

A Java `enum` is not just a disguised integer like in C—it is a full `class` with a **fixed, compile-time-checked** set of singleton instances! Each constant can hold its own fields, constructors, and methods.

```java
public enum OrderStatus {
    PENDING(false),
    SHIPPED(false),
    DELIVERED(true),
    CANCELLED(true);

    private final boolean terminal;

    OrderStatus(boolean terminal) { // Always implicitly private
        this.terminal = terminal;
    }

    public boolean isTerminal() {
        return terminal;
    }
}
```

You can also override methods per constant (great for clean strategy dispatch without `if/else` chains):

```java
public enum Operation {
    ADD { @Override public double apply(double a, double b) { return a + b; } },
    MUL { @Override public double apply(double a, double b) { return a * b; } };

    public abstract double apply(double a, double b);
}
```

## `EnumSet` and `EnumMap`: Zero-Overhead Collections

Because every enum has a compact `.ordinal()` (`0, 1, 2...`), `java.util` includes specialized implementations that crush `HashSet` and `HashMap` in both speed and memory:

- **`EnumSet<E>`**: Internally a single `long` bit vector (for `<= 64` constants). Membership checks run in one bitwise instruction!
- **`EnumMap<K, V>`**: Internally a plain `Object[keys.length]` array indexed by ordinal—zero hashing, zero collisions, and always sorted in declaration order.

```java
import java.util.*;

EnumSet<OrderStatus> active = EnumSet.of(OrderStatus.PENDING, OrderStatus.SHIPPED);
System.out.println(active.contains(OrderStatus.SHIPPED)); // true

EnumMap<OrderStatus, Integer> counts = new EnumMap<>(OrderStatus.class);
counts.put(OrderStatus.PENDING, 14);
counts.put(OrderStatus.DELIVERED, 92);
```

## Watch Out: Persisting `.ordinal()` & `valueOf()` Crashes

1. Never store `status.ordinal()` in a database or JSON API! Inserting a new enum constant in the middle silently shifts every subsequent ordinal. Store `.name()` (string) or an explicit code field instead.
2. `OrderStatus.valueOf("pending")` throws `IllegalArgumentException` (case-sensitive). Normalize input with `.toUpperCase()` and handle unknown values gracefully.

## Key Takeaways

- Java `enum` types define compile-time-checked fixed sets of full objects that can carry fields, private constructors, and constant-specific methods.
- `EnumSet` uses compact bit vectors and `EnumMap` uses flat ordinal-indexed arrays—making both faster and leaner than `HashSet` and `HashMap`.
- Never persist `.ordinal()` in databases or APIs because reordering enum constants breaks stored numbers; persist `.name()` or an explicit code field instead.
- Normalize strings before calling `Enum.valueOf(...)` or wrap lookups to avoid case-sensitivity `IllegalArgumentException` crashes.

## Related Chapters

- [16. Collections](/book/java/08-collections)
- [12. Inheritance & Interfaces](/book/java/06-inheritance-interfaces)
- [17. Collections Part 2](/book/java/collections-part-2)

## Practice

1. Create a `Planet` enum with `mass` and `radius` fields and a `surfaceGravity()` method.
2. Build an `EnumMap<OrderStatus, List<String>>` grouping order IDs by status and print each bucket.
3. Use `EnumSet.complementOf(...)` to derive all non-terminal `OrderStatus` values from a set of terminal ones.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Compute $g = G \cdot \frac{\text{mass}}{\text{radius}^2}$ inside `surfaceGravity()`:

```java
public enum Planet {
    EARTH(5.976e24, 6.37814e6),
    MARS(6.421e23, 3.3972e6);

    private static final double G = 6.67300e-11;
    private final double mass;
    private final double radius;

    Planet(double mass, double radius) {
        this.mass = mass;
        this.radius = radius;
    }

    public double surfaceGravity() {
        return G * mass / (radius * radius);
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `computeIfAbsent` to initialize lists lazily per enum key:

```java
EnumMap<OrderStatus, List<String>> byStatus = new EnumMap<>(OrderStatus.class);
byStatus.computeIfAbsent(OrderStatus.PENDING, k -> new ArrayList<>()).add("ORD-101");
byStatus.computeIfAbsent(OrderStatus.DELIVERED, k -> new ArrayList<>()).add("ORD-098");
byStatus.forEach((status, ids) -> System.out.println(status + ": " + ids));
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`EnumSet.complementOf` returns every enum constant not present in the given `EnumSet`:

```java
EnumSet<OrderStatus> terminal = EnumSet.of(OrderStatus.DELIVERED, OrderStatus.CANCELLED);
EnumSet<OrderStatus> active = EnumSet.complementOf(terminal);
System.out.println(active); // [PENDING, SHIPPED]
```

</details>
