---
title: "16. Collections"
order: 16
readTime: "4 min"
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

```diagram
{
  "type": "memory",
  "title": "HashMap Buckets & Key Hashing",
  "caption": "HashMap hashes each key to select a bucket index in O(1) average time instead of scanning every element linearly.",
  "regions": [
    {
      "name": "Key Hash Lookup",
      "cells": [
        { "id": "k1", "addr": "hash(\"Java\")", "label": "bucket = 2", "value": "0x2A", "tone": "amber" },
        { "id": "k2", "addr": "hash(\"CSS\")", "label": "bucket = 0", "value": "0x1F", "tone": "accent" }
      ]
    },
    {
      "name": "HashMap Table (Buckets)",
      "cells": [
        { "id": "b0", "addr": "bucket[0]", "label": "\"CSS\" -> 14", "value": "O(1)", "tone": "accent" },
        { "id": "b1", "addr": "bucket[1]", "label": "(empty)", "value": "null", "tone": "default" },
        { "id": "b2", "addr": "bucket[2]", "label": "\"Java\" -> 30", "value": "Node", "tone": "amber" },
        { "id": "b3", "addr": "bucket[3]", "label": "\"HTML\" -> 18", "value": "Node", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "k1", "to": "b2", "label": "index 2" },
    { "from": "k2", "to": "b0", "label": "index 0" }
  ]
}
```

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

## Key Takeaways

- Declare variables by **interface** (`List`, `Set`, `Map`, `Deque`) so implementations (`ArrayList`, `HashMap`, `TreeMap`) stay swappable.
- `HashSet` and `HashMap` achieve $O(1)$ average lookup by hashing keys into array buckets, unlike linear $O(n)$ scans on a `List`.
- Use `.merge()`, `.getOrDefault()`, and `.removeIf()` for clean, bug-free collection updates.
- Never structurally modify a collection inside an enhanced `for-each` loop (`ConcurrentModificationException`), and wrap `List.of(...)` when mutability is needed.

## Related Chapters

- [17. Collections Part 2](/book/java/collections-part-2)
- [11. Enums, EnumSet & EnumMap](/book/java/enums-enummap)
- [05. Hashing, Maps & Sets (DSA)](/book/dsa/05-hashing-maps-sets)

## Practice

1. Build a word-frequency `Map<String, Integer>` from a sentence using `map.merge(word, 1, Integer::sum)`.
2. Remove all numbers less than `10` from a `List<Integer>` cleanly using `.removeIf(...)`.
3. Compare `HashSet` vs `TreeSet` by inserting `["Java", "C", "Python", "CSS"]` into both and printing them.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Split on whitespace and accumulate counts in one line per word:

```java
String sentence = "java maps make java fast and maps clean";
Map<String, Integer> freq = new HashMap<>();
for (String word : sentence.split("\\s+")) {
    freq.merge(word, 1, Integer::sum);
}
System.out.println(freq); // {java=2, and=1, clean=1, maps=2, make=1, fast=1}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Wrap `List.of(...)` in a mutable `ArrayList` first, then call `.removeIf(...)`:

```java
List<Integer> nums = new ArrayList<>(List.of(4, 15, 9, 22, 3, 10));
nums.removeIf(n -> n < 10);
System.out.println(nums); // [15, 22, 10]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`HashSet` iterates in hash-bucket order (unspecified), whereas `TreeSet` maintains natural alphabetical order (`[C, CSS, Java, Python]`):

```java
List<String> langs = List.of("Java", "C", "Python", "CSS");
Set<String> hash = new HashSet<>(langs);
Set<String> tree = new TreeSet<>(langs);
System.out.println("HashSet: " + hash); // Arbitrary hash order
System.out.println("TreeSet: " + tree); // [C, CSS, Java, Python]
```

</details>
