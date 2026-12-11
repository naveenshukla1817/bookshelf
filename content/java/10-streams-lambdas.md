---
title: "20. Lambdas & Streams"
order: 20
readTime: "11 min"
level: "Intermediate"
---

# Lambdas & Streams

Why does calling `.filter(...).map(...)` on a Java `Stream` do **zero work** until you attach a terminal operation like `.toList()` or `.sum()`?

## The Mental Model: Lazy Assembly Pipelines

A **Stream** is NOT a data structure—it is a lazy pipeline flowing from a source (like a `List`) through intermediate filters/maps into one final collector. Nothing executes until the terminal step pulls items through, letting Java short-circuit early on `.findFirst()` or `.anyMatch()`!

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

## Practice

1. Given a `List<String>` of names, keep names longer than 4 chars, uppercase them, sort alphabetically, and collect with `.toList()`.
2. Group a list of `Book` records by `category` and count books per category using `Collectors.counting()`.
3. Find the longest string in a list using `.max(Comparator.comparingInt(String::length))`.
