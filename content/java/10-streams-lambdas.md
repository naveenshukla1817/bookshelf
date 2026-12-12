---
title: "20. Lambdas & Streams"
order: 20
readTime: "3 min"
level: "Intermediate"
---

# Lambdas & Streams

Why does calling `.filter(...).map(...)` on a Java `Stream` do **zero work** until you attach a terminal operation like `.toList()` or `.sum()`?

## The Mental Model: Lazy Assembly Pipelines

A **Stream** is NOT a data structure—it is a lazy pipeline flowing from a source (like a `List`) through intermediate filters/maps into one final collector. Nothing executes until the terminal step pulls items through, letting Java short-circuit early on `.findFirst()` or `.anyMatch()`!

```diagram
{
  "type": "flow",
  "title": "Stream Pipeline: Source -> Filter -> Map -> Collect",
  "caption": "Intermediate steps (.filter, .map) build a lazy pipeline; elements flow only when the terminal step (.toList) pulls them.",
  "nodes": [
    { "id": "src", "label": "shelf.stream()", "sub": "Source: List<Book>", "tone": "default" },
    { "id": "flt", "label": ".filter(...)", "sub": "Lazy predicate", "tone": "amber" },
    { "id": "map", "label": ".map(Book::title)", "sub": "Lazy transform", "tone": "accent" },
    { "id": "col", "label": ".toList()", "sub": "Terminal pull", "tone": "emerald" }
  ],
  "edges": ["pulls", "matches", "collects"]
}
```

```java
import java.util.*;
import java.util.stream.*;

record Book(String title, String category, int chapters) {}

List<Book> shelf = List.of(
    new Book("Python", "General", 12),
    new Book("HTML5", "Web Dev", 18),
    new Book("CSS3", "Web Dev", 14)
);

List<String> webTitles = shelf.stream()
    .filter(b -> b.category().equals("Web Dev"))
    .sorted(Comparator.comparingInt(Book::chapters).reversed())
    .map(Book::title)         // method reference = b -> b.title()
    .toList();                // Java 16+ concise terminal collector!

int totalWebChapters = shelf.stream()
    .filter(b -> b.category().equals("Web Dev"))
    .mapToInt(Book::chapters)
    .sum();
```

## Grouping With `Collectors.groupingBy`

```java
Map<String, List<Book>> byCategory = shelf.stream()
    .collect(Collectors.groupingBy(Book::category));
```

## Watch Out: Reusing a Consumed Stream or Mutating External Lists

1. Once a terminal operation runs on a `Stream`, that stream is **closed forever**—reusing it throws `IllegalStateException`.
2. Never mutate an external `ArrayList` inside `.forEach(...)`! Collect cleanly with `.toList()` or `.collect(...)` so pipelines remain pure and parallel-safe.

## Key Takeaways

- A `Stream` is a **lazy assembly pipeline**, not a data container; intermediate operations (`filter`, `map`, `sorted`) do zero work until a terminal operation runs.
- Method references (`Book::title`) and `.toList()` (Java 16+) keep pipelines concise and readable.
- `Collectors.groupingBy(...)` partitions streams into lookup maps in a single pass.
- Streams are **single-use**—never reuse a consumed stream, and never mutate external lists inside `.forEach(...)`.

## Related Chapters

- [19. Inner Classes, Functional Interfaces & Lambdas](/book/java/inner-classes-functional-lambdas)
- [21. Streams Advanced](/book/java/streams-advanced)
- [16. Collections](/book/java/08-collections)

## Practice

1. Given a `List<String>` of names, keep names longer than 4 chars, uppercase them, sort alphabetically, and collect with `.toList()`.
2. Group a list of `Book` records by `category` and count books per category using `Collectors.counting()`.
3. Find the longest string in a list using `.max(Comparator.comparingInt(String::length))`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Chain `.filter`, `.map`, `.sorted()`, and `.toList()`:

```java
List<String> names = List.of("Ada", "Grace", "Linus", "Alan", "Barbara");
List<String> result = names.stream()
    .filter(n -> n.length() > 4)
    .map(String::toUpperCase)
    .sorted()
    .toList(); // [BARBARA, GRACE, LINUS]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Pass `Collectors.counting()` as the downstream collector to `groupingBy`:

```java
Map<String, Long> counts = shelf.stream()
    .collect(Collectors.groupingBy(Book::category, Collectors.counting()));
// {General=1, Web Dev=2}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`.max(...)` returns an `Optional<String>` because the input list might be empty:

```java
Optional<String> longest = names.stream()
    .max(Comparator.comparingInt(String::length));
longest.ifPresent(System.out::println); // Barbara
```

</details>
