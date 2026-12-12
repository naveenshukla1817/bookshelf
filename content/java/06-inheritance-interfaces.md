---
title: "12. Inheritance & Interfaces"
order: 12
readTime: "4 min"
level: "Intermediate"
---

# Inheritance & Interfaces

Why does Java forbid a class from inheriting from two parent classes—yet allow it to implement ten interfaces, and how do Java 16+ `record` types cut 50 lines of data-class boilerplate into 1 line?

## The Mental Model: Contracts (`interface`) Over Rigid Family Trees (`extends`)

Deep inheritance trees become brittle fast. Modern Java prefers **interfaces** to define capabilities (*"can serialize"*, *"can notify"*) and **records** for clean immutable data carriers—reserving `extends` only for clear *"is-a"* hierarchies.

## Interfaces, Polymorphism & `@Override`

```java
interface Notifier {
    void send(String message);
}

class EmailNotifier implements Notifier {
    @Override
    public void send(String message) {
        System.out.println("Email: " + message);
    }
}

class SmsNotifier implements Notifier {
    @Override
    public void send(String message) {
        System.out.println("SMS: " + message);
    }
}
```

Any method taking `Notifier n` works seamlessly with both `EmailNotifier` and `SmsNotifier` (**polymorphism**)!

## Abstract Classes vs. Interfaces vs. Records

| Feature | `interface` | `abstract class` | `record` (Java 16+) |
| :--- | :--- | :--- | :--- |
| Multiple per class? | **Yes** | No (single `extends`) | Implicitly `final` |
| Instance mutable state? | No (constants only) | Yes | No (shallowly immutable) |
| Auto `equals`/`hashCode`/`toString`? | No | No | **Yes!** |

```java
// 1 line generates constructor, getters, equals, hashCode, and toString!
public record Chapter(String title, int order, String level) {}
```

```diagram
{
  "type": "tree",
  "title": "Interface & Class Inheritance Hierarchy",
  "caption": "Classes can extend only one parent class (or abstract base), yet can implement multiple interfaces. Records are implicitly final data carriers.",
  "nodes": [
    { "id": "obj", "label": "Object", "sub": "root superclass", "x": 320, "y": 34, "tone": "default" },
    { "id": "iface", "label": "Notifier", "sub": "interface", "x": 140, "y": 114, "tone": "amber" },
    { "id": "base", "label": "BaseAlert", "sub": "abstract class", "x": 320, "y": 114, "tone": "accent" },
    { "id": "rec", "label": "Chapter", "sub": "record (final)", "x": 500, "y": 114, "tone": "default" },
    { "id": "email", "label": "EmailNotifier", "x": 140, "y": 204, "tone": "emerald" },
    { "id": "sms", "label": "SmsNotifier", "x": 320, "y": 204, "tone": "emerald" }
  ],
  "edges": [
    { "from": "base", "to": "obj", "label": "ext", "directed": true },
    { "from": "rec", "to": "obj", "label": "ext", "directed": true },
    { "from": "email", "to": "iface", "label": "impl", "directed": true, "tone": "amber" },
    { "from": "sms", "to": "iface", "label": "impl", "directed": true, "tone": "amber" },
    { "from": "sms", "to": "base", "label": "ext", "directed": true }
  ]
}
```

## Watch Out: Calling Overridable Methods Inside a Constructor

Never call a non-`final` overridable method from inside a parent constructor! When a subclass instantiates, the parent constructor runs **before** subclass fields are initialized, leading to subtle `null` or `0` bugs.

## Key Takeaways

- Java allows **single class inheritance** (`extends`) to avoid diamond ambiguity, while supporting **multiple interface implementation** (`implements`).
- Programming to an **interface** (`Notifier`) lets unrelated classes be used interchangeably through **polymorphism**.
- Java 16+ `record` types eliminate boilerplate for immutable data models by generating constructor, accessors, `equals`, `hashCode`, and `toString`.
- Never invoke non-`final` overridable methods inside a constructor because subclass fields are not yet initialized.

## Related Chapters

- [13. Inheritance in Depth](/book/java/inheritance-in-depth)
- [10. Classes & Objects](/book/java/05-classes-objects)
- [06. Inheritance & Polymorphism (C++)](/book/cpp/06-inheritance-polymorphism)

## Practice

1. Create a `Shape` interface with `double area()` and implement `Circle` and `Rectangle` as `record` types!
2. Write a `printTotalArea(List<Shape> shapes)` method demonstrating polymorphism.
3. Add a compact constructor inside a `record Score(int value)` that throws `IllegalArgumentException` if `value < 0 || value > 100`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Records can implement interfaces directly while keeping concise value semantics:

```java
public interface Shape {
    double area();
}

public record Circle(double radius) implements Shape {
    @Override public double area() { return Math.PI * radius * radius; }
}

public record Rectangle(double width, double height) implements Shape {
    @Override public double area() { return width * height; }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Because every element implements `Shape`, dynamic dispatch selects each concrete `area()` implementation at runtime:

```java
public static void printTotalArea(List<Shape> shapes) {
    double total = 0;
    for (Shape s : shapes) {
        total += s.area();
    }
    System.out.printf("Total area: %.2f%n", total);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

A compact constructor omits the parameter list and runs validation before implicit field assignment:

```java
public record Score(int value) {
    public Score {
        if (value < 0 || value > 100) {
            throw new IllegalArgumentException("Score must be 0..100: " + value);
        }
    }
}
```

</details>
