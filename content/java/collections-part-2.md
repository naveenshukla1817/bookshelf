---
title: "17. Collections Part 2"
order: 17
readTime: "10 min"
level: "Intermediate"
---

# Collections Part 2

When does an `ArrayList` lose to a `PriorityQueue` or `TreeMap`—and why does calling `Collections.binarySearch()` on an unsorted list return garbage without throwing an error?

## The Mental Model: Picking Specialized Data Structures

Beyond `ArrayList`, `HashSet`, and `HashMap`, the `java.util` framework includes specialized structures tuned for ordering, queues, and safe views:

| Class | Underlying Structure | Key Feature | Time Complexity |
| :--- | :--- | :--- | :---: |
| `LinkedList` | Doubly-linked nodes | Implements `List` + `Deque` | $O(1)$ ends, $O(n)$ index |
| `PriorityQueue` | Binary min-heap | Always pops smallest (or custom `Comparator`) | $O(\log n)$ push/pop |
| `TreeMap` | Red-Black BST | Keys stay sorted; supports range queries | $O(\log n)$ get/put |

```java
import java.util.*;

// Max-heap using Comparator.reverseOrder()
PriorityQueue<Integer> topScores = new PriorityQueue<>(Comparator.reverseOrder());
topScores.addAll(List.of(45, 98, 72, 91));
System.out.println(topScores.poll()); // 98 (highest priority first)

// TreeMap keeps keys sorted and supports floor/ceiling lookups
TreeMap<Integer, String> tiers = new TreeMap<>();
tiers.put(0, "Bronze");
tiers.put(1000, "Silver");
tiers.put(5000, "Gold");
System.out.println(tiers.floorEntry(2400).getValue()); // "Silver"
```

## Safe Traversal with `Iterator`

Before `.removeIf(...)` existed, `Iterator<E>` was the safe way to delete while looping—and it's still essential when you need custom stateful iteration:

```java
List<String> tasks = new ArrayList<>(List.of("build", "skip-test", "deploy"));
Iterator<String> it = tasks.iterator();
while (it.hasNext()) {
    if (it.next().startsWith("skip-")) {
        it.remove(); // Safe! Uses iterator's own remove()
    }
}
```

## `java.util.Collections` Power Utilities

| Method | What It Does |
| :--- | :--- |
| `Collections.unmodifiableList(list)` | Read-only view (still reflects changes to original `list`; use `List.copyOf` for true snapshot) |
| `Collections.binarySearch(sorted, key)` | $O(\log n)$ index lookup (requires sorted `List`!) |
| `Collections.frequency(col, item)` | Counts occurrences cleanly |
| `Collections.reverse(list)` / `shuffle(list)` | Mutates list in place |

## Watch Out: Unsorted `binarySearch` & `PriorityQueue` Iteration

1. `Collections.binarySearch(list, x)` assumes ascending order—on an unsorted list it silently returns a wrong index!
2. Iterating a `PriorityQueue` with `for (var x : pq)` does **not** visit elements in sorted order! Only repeated `.poll()` drains elements in priority order.

## Practice

1. Build a task scheduler using `PriorityQueue<Task>` ordered by urgency (`1` = highest), then drain it with `while (!pq.isEmpty()) pq.poll()`.
2. Use a `TreeMap<Integer, String>` grade scale (`0->"F"`, `60->"D"`, `70->"C"`, `80->"B"`, `90->"A"`) and `floorEntry(score)` to grade scores.
3. Sort a list of words with `Collections.sort`, search for a word with `Collections.binarySearch`, and count duplicates with `Collections.frequency`.
