---
title: "12. Inheritance & Interfaces"
order: 12
readTime: "12 min"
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

## Watch Out: Calling Overridable Methods Inside a Constructor

Never call a non-`final` overridable method from inside a parent constructor! When a subclass instantiates, the parent constructor runs **before** subclass fields are initialized, leading to subtle `null` or `0` bugs.

## Practice

1. Create a `Shape` interface with `double area()` and implement `Circle` and `Rectangle` as `record` types!
2. Write a `printTotalArea(List<Shape> shapes)` method demonstrating polymorphism.
3. Add a compact constructor inside a `record Score(int value)` that throws `IllegalArgumentException` if `value < 0 || value > 100`.
