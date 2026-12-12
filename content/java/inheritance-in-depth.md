---
title: "13. Inheritance in Depth"
order: 13
readTime: "5 min"
level: "Intermediate"
---

# Inheritance in Depth

Why does overriding `equals()` without overriding `hashCode()` cause a `HashMap` or `HashSet` to lose objects that are literally right inside it—and how do Java 17+ `sealed` classes give you total control over subclasses?

## The Mental Model: Shared Base State & The `Object` Contract

Every Java class implicitly extends `java.lang.Object`. When you use `extends`, a subclass inherits non-`private` members (`public` and `protected`), chains parent initialization via `super(...)`, and can be prevented from being overridden (`final` method) or subclassed (`final` class).

Use an **`abstract class`** when related types share concrete fields or partial behavior, and reserve **`interface`** for pure capabilities.

```java
public abstract class Shape {
    protected final String color; // Accessible to subclasses

    protected Shape(String color) {
        this.color = color;
    }

    public abstract double area(); // Subclasses must implement
}

public class Circle extends Shape {
    private final double radius;

    public Circle(String color, double radius) {
        super(color); // Must be the first statement!
        this.radius = radius;
    }

    @Override
    public double area() {
        return Math.PI * radius * radius;
    }
}
```

## The `equals()` and `hashCode()` Contract

By default, `Object.equals()` checks reference identity (`==`). When two distinct instances represent the same logical entity, override **both** `equals()` and `hashCode()`:
- If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true`.
- Hash collections (`HashMap`, `HashSet`) check `hashCode()` first to pick a bucket, and only call `equals()` inside matching buckets!

```java
import java.util.Objects;

public final class UserKey {
    private final String org;
    private final int id;

    public UserKey(String org, int id) { this.org = org; this.id = id; }

    @Override
    public boolean equals(Object o) {
        return (o instanceof UserKey other)
            && id == other.id
            && Objects.equals(org, other.org);
    }

    @Override
    public int hashCode() {
        return Objects.hash(org, id);
    }
}
```

*(Better yet: Java `record UserKey(String org, int id) {}` generates `equals`, `hashCode`, and `toString` automatically!)*

## `sealed` Classes (Java 17+)

`sealed` restricts *which* classes may extend a base type using `permits`, letting `switch` expressions verify exhaustiveness without a catch-all `default`:

```java
public sealed interface Payment permits Card, Cash {}
public record Card(String last4) implements Payment {}
public record Cash(double amount) implements Payment {}
```

## Watch Out: Calling Overridable Methods in a Constructor

Never call an overridable (non-`final`, non-`private`) method from a parent constructor! Subclass fields have **not** been initialized yet when `super(...)` runs, so the overridden method sees `0` or `null`.

## Key Takeaways

- Every class inherits from `java.lang.Object`; `abstract class` models shared state and partial behavior, while `super(...)` must be the first call in a subclass constructor.
- Override `equals()` and `hashCode()` together using the same identifying fields so hash-based collections (`HashMap`, `HashSet`) behave consistently.
- Java 17+ `sealed` classes and interfaces restrict permitted subtypes via `permits`, enabling compiler-verified exhaustive `switch` expressions.
- Never call overridable methods from a constructor because subclass fields are still uninitialized when `super(...)` executes.

## Related Chapters

- [12. Inheritance & Interfaces](/book/java/06-inheritance-interfaces)
- [10. Classes & Objects](/book/java/05-classes-objects)
- [06. Inheritance & Polymorphism (C++)](/book/cpp/06-inheritance-polymorphism)

## Practice

1. Build an `abstract class Employee` with `protected String name` and abstract `double monthlyPay()`, then implement `SalariedEmployee` and `HourlyEmployee`.
2. Override `equals()` and `hashCode()` on a `Product(String sku, double price)` class using `instanceof` pattern matching and `Objects.hash`.
3. Model a `sealed interface Result permits Success, Failure` with two `record` implementations.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```java
public abstract class Employee {
    protected final String name;
    protected Employee(String name) { this.name = name; }
    public abstract double monthlyPay();
}

public class SalariedEmployee extends Employee {
    private final double annualSalary;
    public SalariedEmployee(String name, double annualSalary) {
        super(name);
        this.annualSalary = annualSalary;
    }
    @Override public double monthlyPay() { return annualSalary / 12.0; }
}

public class HourlyEmployee extends Employee {
    private final double rate, hours;
    public HourlyEmployee(String name, double rate, double hours) {
        super(name);
        this.rate = rate; this.hours = hours;
    }
    @Override public double monthlyPay() { return rate * hours; }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```java
public final class Product {
    private final String sku;
    private final double price;

    public Product(String sku, double price) {
        this.sku = sku;
        this.price = price;
    }

    @Override
    public boolean equals(Object o) {
        return (o instanceof Product other)
            && Double.compare(price, other.price) == 0
            && Objects.equals(sku, other.sku);
    }

    @Override
    public int hashCode() {
        return Objects.hash(sku, price);
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Records are implicitly `final`, so they satisfy `sealed` subtype rules automatically:

```java
public sealed interface Result permits Success, Failure {}
public record Success(String data) implements Result {}
public record Failure(String error) implements Result {}
```

</details>
