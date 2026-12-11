---
title: "18. Generics"
order: 18
readTime: "10 min"
level: "Intermediate"
---

# Generics

Why won't Java let you pass a `List<Integer>` to a method expecting `List<Number>`—even though `Integer` IS a `Number`—and how does **PECS** (`extends` vs. `super`) solve that puzzle?

## The Mental Model: Compile-Time Type Safety + Wildcard Variance

Before Java 5, `List` held raw `Object`s, causing `ClassCastException` crashes at runtime. **Generics** enforce element types at compile time. Because `List<Integer>` is *invariant* (if it were a `List<Number>`, someone could add a `Double` into your `Integer` list!), Java uses **bounded wildcards** (`? extends` / `? super`) for flexible APIs.

## Generic Classes & Methods

```java
public class Box<T> {
    private final T value;
    public Box(T value) { this.value = value; }
    public T get() { return value; }
}

// Generic method with bounded type parameter:
public static <T extends Comparable<T>> T maxOf(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}
```

## Mastering PECS: Producer `extends`, Consumer `super`

- **Read/Produce** items from a collection → `List<? extends Number>` (accepts `List<Integer>`, `List<Double>`).
- **Write/Consume** items into a collection → `List<? super Integer>` (accepts `List<Integer>`, `List<Number>`, `List<Object>`).

```java
public static double sumAll(List<? extends Number> nums) {
    double total = 0;
    for (Number n : nums) total += n.doubleValue();
    return total;
}
```

## Watch Out: Type Erasure at Runtime

Java erases generic type parameters during compilation (`List<String>` and `List<Integer>` are both `List` at runtime). That's why you **cannot** write `new T()` or `if (obj instanceof List<String>)`—pass a `Class<T>` token or factory `Supplier<T>` when runtime creation is needed.

## Practice

1. Implement a generic `Pair<K, V>` record and test it with `<String, Integer>`.
2. Write `double average(List<? extends Number> numbers)` and test it on both `List<Integer>` and `List<Double>`.
3. Implement `void addDefaults(List<? super Integer> target)` that appends `1, 2, 3` into either a `List<Integer>` or `List<Number>`.
