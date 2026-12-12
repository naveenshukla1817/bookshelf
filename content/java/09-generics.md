---
title: "18. Generics"
order: 18
readTime: "3 min"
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

## Key Takeaways

- **Generics** shift type errors from runtime `ClassCastException` crashes to compile-time checks without sacrificing code reuse.
- Generic types like `List<Integer>` and `List<Number>` are **invariant**—use bounded wildcards to express variance safely.
- Apply **PECS**: use `? extends T` when **producing** (reading) values, and `? super T` when **consuming** (writing) values.
- Because of **type erasure**, generic type arguments `T` do not exist at runtime (`new T()` or `instanceof List<String>` will not compile).

## Related Chapters

- [16. Collections](/book/java/08-collections)
- [19. Inner Classes, Functional Interfaces & Lambdas](/book/java/inner-classes-functional-lambdas)
- [20. Lambdas & Streams](/book/java/10-streams-lambdas)

## Practice

1. Implement a generic `Pair<K, V>` record and test it with `<String, Integer>`.
2. Write `double average(List<? extends Number> numbers)` and test it on both `List<Integer>` and `List<Double>`.
3. Implement `void addDefaults(List<? super Integer> target)` that appends `1, 2, 3` into either a `List<Integer>` or `List<Number>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Records support generic type parameters directly in their header:

```java
public record Pair<K, V>(K key, V value) {}

Pair<String, Integer> entry = new Pair<>("Java", 21);
System.out.println(entry.key() + " -> " + entry.value());
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `? extends Number` because the method reads (`produces`) `Number` elements:

```java
public static double average(List<? extends Number> numbers) {
    if (numbers.isEmpty()) return 0.0;
    double sum = 0.0;
    for (Number n : numbers) {
        sum += n.doubleValue();
    }
    return sum / numbers.size();
}
// Works for both average(List.of(10, 20)) and average(List.of(1.5, 2.5))
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use `? super Integer` because the method writes (`consumes`) `Integer` values into the target list:

```java
public static void addDefaults(List<? super Integer> target) {
    target.add(1);
    target.add(2);
    target.add(3);
}

List<Number> numbers = new ArrayList<>();
addDefaults(numbers); // Valid because Number is a supertype of Integer
```

</details>
