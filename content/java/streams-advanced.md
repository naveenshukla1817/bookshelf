---
title: "21. Streams Advanced"
order: 21
readTime: "4 min"
level: "Advanced"
---

# Streams Advanced

How can you flatten a `List<List<Order>>` into one stream, group orders by status, and compute total revenue—without writing a single `for` loop or temporary map?

## The Mental Model: Transforming, Flattening & Collecting

Once you know `.filter()` and `.map()`, three power tools unlock real-world data pipelines:
1. **`flatMap`**: Turns each element into a *stream* of zero or more items and flattens them into one stream (`Stream<Stream<T>> -> Stream<T>`).
2. **`reduce`**: Folds a stream down to a single summary value.
3. **Primitive Streams (`IntStream`, `LongStream`, `DoubleStream`)**: Avoid boxing `int -> Integer` overhead and expose `.sum()`, `.average()`, `.summaryStatistics()`.

```java
import java.util.*;
import java.util.stream.*;

record Order(String customer, List<String> items, double total, boolean paid) {}

List<Order> orders = List.of(
    new Order("Alice", List.of("Book", "Pen"), 42.0, true),
    new Order("Bob", List.of("Laptop"), 999.0, false)
);

// Flatten all items across all orders
List<String> allItems = orders.stream()
    .flatMap(o -> o.items().stream())
    .distinct()
    .toList();

// Fold total paid revenue with reduce
double paidSum = orders.stream()
    .filter(Order::paid)
    .map(Order::total)
    .reduce(0.0, Double::sum);
```

## Power `Collectors`: `joining`, `toMap`, `partitioningBy`

`Collectors` turns streams into strings, lookup maps, and two-way splits:

```java
// 1. Delimited string joining
String names = orders.stream()
    .map(Order::customer)
    .collect(Collectors.joining(", ", "[", "]")); // "[Alice, Bob]"

// 2. Partition into true/false buckets
Map<Boolean, List<Order>> byPaid = orders.stream()
    .collect(Collectors.partitioningBy(Order::paid));

// 3. Build a Map (supply merge function for duplicate keys!)
Map<String, Double> spendByCustomer = orders.stream()
    .collect(Collectors.toMap(
        Order::customer,
        Order::total,
        Double::sum
    ));
```

Use `IntStream.range(0, 10)` or `list.stream().mapToInt(...).sum()` whenever crunching numbers at scale.

## Watch Out: Duplicate Keys in `Collectors.toMap`

Calling `Collectors.toMap(Order::customer, Order::total)` without a 3rd merge argument throws `IllegalStateException: Duplicate key` the first time a customer places two orders! Always pass a merge function like `Double::sum` or `(a, b) -> b`. Also remember a `Stream` can only be consumed **once**.

## Key Takeaways

- `flatMap` flattens nested collections (`Stream<Stream<T>> -> Stream<T>`) into a single continuous pipeline.
- Primitive streams (`IntStream`, `LongStream`, `DoubleStream`) avoid autoboxing overhead and expose `.sum()`, `.average()`, and `.summaryStatistics()`.
- `Collectors.joining`, `Collectors.partitioningBy`, and `Collectors.toMap` build formatted strings, boolean splits, and lookup maps declaratively.
- Always pass a 3rd merge function (such as `Double::sum` or `(a, b) -> b`) to `Collectors.toMap` whenever duplicate keys are possible.

## Related Chapters

- [20. Lambdas & Streams](/book/java/10-streams-lambdas)
- [19. Inner Classes, Functional Interfaces & Lambdas](/book/java/inner-classes-functional-lambdas)
- [16. Collections](/book/java/08-collections)

## Practice

1. Use `flatMap` on a `List<String>` of sentences (`s.split("\\s+")`) to produce a sorted list of unique lowercase words.
2. Compute `IntSummaryStatistics` (min, max, average, sum) on an array of test scores using `Arrays.stream(scores).summaryStatistics()`.
3. Partition a list of integers into evens and odds with `Collectors.partitioningBy`, and join the evens into a comma-separated string.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Split each sentence into an array, convert to a stream with `Arrays.stream(...)`, lowercase, deduplicate, and sort:

```java
List<String> sentences = List.of("Java streams rock", "Streams are lazy");
List<String> words = sentences.stream()
    .flatMap(s -> Arrays.stream(s.split("\\s+")))
    .map(String::toLowerCase)
    .distinct()
    .sorted()
    .toList(); // [are, java, lazy, rock, streams]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`Arrays.stream(int[])` returns an `IntStream` with built-in summary statistics:

```java
int[] scores = {72, 88, 95, 64, 91};
IntSummaryStatistics stats = Arrays.stream(scores).summaryStatistics();
System.out.printf("min=%d, max=%d, avg=%.1f, sum=%d%n",
    stats.getMin(), stats.getMax(), stats.getAverage(), stats.getSum());
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);
Map<Boolean, List<Integer>> split = nums.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));

String evensCsv = split.get(true).stream()
    .map(String::valueOf)
    .collect(Collectors.joining(", ")); // "2, 4, 6"
```

</details>
