---
title: "19. Inner Classes, Functional Interfaces & Lambdas"
order: 19
readTime: "4 min"
level: "Intermediate"
---

# Inner Classes, Functional Interfaces & Lambdas

How did Java shrink 10-line anonymous inner classes into 1-line lambdas—and why does a lambda complain when you try to reassign a local variable inside it?

## The Mental Model: Passing Behavior as Data

Before Java 8, passing a callback required defining a nested class or verbose anonymous class. Today, any **functional interface** (an interface with **one** abstract method, marked `@FunctionalInterface`) can be implemented inline with a **lambda expression** `args -> body`.

First, know the difference between nested class kinds:
- **`static class Nested`**: Doesn't hold a hidden pointer to the outer instance (prefer this by default to avoid memory leaks!).
- **Inner `class Inner`**: Bound to a specific outer instance (`Outer.this`).

```java
public class Cache {
    public static class Entry { // Independent helper class
        final String key;
        Entry(String key) { this.key = key; }
    }
}
```

## `default` / `static` Interface Methods & `java.util.function`

Interfaces can now carry `default` methods (with a body) and `static` helper factories without breaking existing implementations. Meanwhile, `java.util.function` gives you ready-made functional interfaces so you rarely need to invent your own:

| Interface | Signature | Use Case |
| :--- | :--- | :--- |
| `Predicate<T>` | `T -> boolean` | Filtering (`s -> s.length() > 3`) |
| `Function<T, R>` | `T -> R` | Mapping (`String::length`) |
| `Consumer<T>` | `T -> void` | Side effects (`System.out::println`) |
| `Supplier<T>` | `() -> T` | Lazy creation (`ArrayList::new`) |

```java
import java.util.function.*;

Predicate<String> nonEmpty = s -> !s.isBlank();
Function<String, Integer> len = String::length; // Method reference!
Consumer<Integer> print = n -> System.out.println("Length: " + n);

if (nonEmpty.test("Java")) {
    print.accept(len.apply("Java"));
}
```

## `Comparable` vs. `Comparator` (Essential for Streams)

- **`Comparable<T>`**: Natural ordering implemented *inside* the class (`compareTo(T other)`).
- **`Comparator<T>`**: External, flexible sorting strategies passed as lambdas or chained builders!

```java
record Book(String title, int pages) {}

List<Book> books = new ArrayList<>(List.of(new Book("Java", 350), new Book("C", 220)));
books.sort(Comparator.comparingInt(Book::pages).thenComparing(Book::title));
```

## Watch Out: "Effectively Final" Variables in Lambdas

A lambda can capture local variables from its enclosing method **only if they are `final` or effectively final** (never reassigned). Writing `int count = 0; list.forEach(x -> count++);` fails to compile—use `AtomicInteger` or a stream `.count()` instead!

## Key Takeaways

- Prefer `static class Nested` over non-static inner classes unless you explicitly need a reference to the enclosing outer instance (`Outer.this`).
- Any `@FunctionalInterface` (one abstract method) can be implemented concisely with a lambda or method reference (`String::length`).
- Standard `java.util.function` types (`Predicate`, `Function`, `Consumer`, `Supplier`) cover most callback needs, and `Comparator` chains compose clean multi-key sorting.
- Local variables captured by a lambda must be `final` or **effectively final** (never reassigned).

## Related Chapters

- [20. Lambdas & Streams](/book/java/10-streams-lambdas)
- [21. Streams Advanced](/book/java/streams-advanced)
- [18. Generics](/book/java/09-generics)

## Practice

1. Write a static nested class `PageResult` inside a `Paginator` class and instantiate it without creating a `Paginator`.
2. Compose two `Predicate<String>` instances (`startsWith("J")` and `length() > 3`) using `.and(...)` and test words.
3. Sort a list of `record Student(String name, double gpa)` descending by GPA, then alphabetically by name using `Comparator.comparing(...).reversed().thenComparing(...)`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Because `PageResult` is `static`, it needs no outer `Paginator` instance:

```java
public class Paginator {
    public static class PageResult {
        private final int page;
        private final int total;
        public PageResult(int page, int total) { this.page = page; this.total = total; }
        public int page() { return page; }
        public int total() { return total; }
    }
}

Paginator.PageResult result = new Paginator.PageResult(1, 5);
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```java
Predicate<String> startsWithJ = s -> s.startsWith("J");
Predicate<String> longerThan3 = s -> s.length() > 3;
Predicate<String> combined = startsWithJ.and(longerThan3);

System.out.println(combined.test("Java")); // true
System.out.println(combined.test("JVM"));  // false
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use `Comparator.comparingDouble(Student::gpa).reversed()` followed by `.thenComparing(Student::name)`:

```java
record Student(String name, double gpa) {}

List<Student> students = new ArrayList<>(List.of(
    new Student("Zoe", 3.9),
    new Student("Ada", 3.9),
    new Student("Bob", 3.5)
));

students.sort(
    Comparator.comparingDouble(Student::gpa)
              .reversed()
              .thenComparing(Student::name)
);
// [Ada (3.9), Zoe (3.9), Bob (3.5)]
```

</details>
