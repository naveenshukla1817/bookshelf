---
title: "16. Collections"
order: 16
readTime: "11 min"
level: "Intermediate"
---

# Collections

Why can checking `list.contains(id)` across 500,000 items freeze a Java API—while switching to a `HashSet` or `HashMap` finishes in less than a millisecond?

## The Mental Model: Program to the Interface (`List`, `Set`, `Map`)

Always declare variables using the **interface** (`List<String> names = new ArrayList<>();`) so you can swap implementations later without breaking callers!

| Interface | Common Class | Lookup | Order | Best Used For |
| :--- | :--- | :---: | :--- | :--- |
| `List` | `ArrayList` | $O(1)$ by index | Insertion order | Ordered, resizable lists |
| `Set` | `HashSet` / `LinkedHashSet` | $O(1)$ | Unordered / Insertion | Unique items, fast `contains()` |
| `Map` | `HashMap` / `TreeMap` | $O(1)$ / $O(\log n)$ | Unordered / Sorted keys | Key → value lookup tables |
| `Deque` | `ArrayDeque` | $O(1)$ ends | FIFO / LIFO | Stacks & queues (beats `Stack`!) |

```java
import java.util.*;

List<String> books = new ArrayList<>(List.of("Python", "HTML", "CSS"));
books.add("Java");

Map<String, Integer> chapters = new HashMap<>();
chapters.put("Python", 12);
chapters.put("HTML", 18);

// Safe defaults + concise frequency counting:
int cCount = chapters.getOrDefault("C", 0);
chapters.merge("Python", 1, Integer::sum);

for (var entry : chapters.entrySet()) {
    System.out.println(entry.getKey() + " -> " + entry.getValue());
}
```

## Watch Out: `ConcurrentModificationException` & Unmodifiable `List.of`

1. Removing items inside `for (String b : books) { if (...) books.remove(b); }` throws `ConcurrentModificationException`! Use `books.removeIf(b -> b.startsWith("H"));` instead.
2. `List.of(...)` and `Map.of(...)` create **unmodifiable** collections—calling `.add()` or `.put()` throws `UnsupportedOperationException`. Wrap in `new ArrayList<>(List.of(...))` when mutability is needed.

## Practice

1. Build a word-frequency `Map<String, Integer>` from a sentence using `map.merge(word, 1, Integer::sum)`.
2. Remove all numbers less than `10` from a `List<Integer>` cleanly using `.removeIf(...)`.
3. Compare `HashSet` vs `TreeSet` by inserting `["Java", "C", "Python", "CSS"]` into both and printing them.
