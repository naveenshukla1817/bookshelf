---
title: "17. Collections Part 2"
order: 17
readTime: "4 min"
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

## Key Takeaways

- Choose `PriorityQueue` ($O(\log n)$ push/pop) for priority scheduling, `TreeMap` ($O(\log n)$) for sorted keys and range queries like `floorEntry`, and `LinkedList` when implementing both `List` and `Deque`.
- Iterating a `PriorityQueue` with `for-each` does **not** guarantee sorted order—always drain it via repeated `.poll()`.
- Use `Iterator.remove()` (or `.removeIf()`) when removing elements during traversal, and sort a `List` before calling `Collections.binarySearch()`.
- `List.copyOf(...)` creates an immutable snapshot, whereas `Collections.unmodifiableList(...)` only wraps a live view of the backing list.

## Related Chapters

- [16. Collections](/book/java/08-collections)
- [11. Enums, EnumSet & EnumMap](/book/java/enums-enummap)
- [14. Heaps & Priority Queues (DSA)](/book/dsa/14-heaps-priority-queues)

## Practice

1. Build a task scheduler using `PriorityQueue<Task>` ordered by urgency (`1` = highest), then drain it with `while (!pq.isEmpty()) pq.poll()`.
2. Use a `TreeMap<Integer, String>` grade scale (`0->"F"`, `60->"D"`, `70->"C"`, `80->"B"`, `90->"A"`) and `floorEntry(score)` to grade scores.
3. Sort a list of words with `Collections.sort`, search for a word with `Collections.binarySearch`, and count duplicates with `Collections.frequency`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Model `Task` as a `record` and supply `Comparator.comparingInt(Task::urgency)`:

```java
record Task(String name, int urgency) {}

PriorityQueue<Task> pq = new PriorityQueue<>(Comparator.comparingInt(Task::urgency));
pq.add(new Task("Docs", 3));
pq.add(new Task("Outage", 1));
pq.add(new Task("Review", 2));

while (!pq.isEmpty()) {
    System.out.println(pq.poll()); // Outage (1), Review (2), Docs (3)
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`floorEntry(score)` returns the greatest key less than or equal to `score`:

```java
TreeMap<Integer, String> scale = new TreeMap<>();
scale.put(0, "F"); scale.put(60, "D"); scale.put(70, "C");
scale.put(80, "B"); scale.put(90, "A");

System.out.println(scale.floorEntry(85).getValue()); // "B"
System.out.println(scale.floorEntry(55).getValue()); // "F"
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
List<String> words = new ArrayList<>(List.of("java", "api", "java", "stream"));
Collections.sort(words);                              // [api, java, java, stream]
int idx = Collections.binarySearch(words, "stream");  // 3
int count = Collections.frequency(words, "java");     // 2
```

</details>
