---
title: "07. Lists, Tuples, Sets & Dictionaries"
order: 7
readTime: "4 min"
level: "Beginner"
---

# Lists, Tuples, Sets & Dictionaries

Suppose you have 1,000,000 user IDs—why does checking `"alice" in users` finish in microseconds on a `set` or `dict`, yet crawl on a `list`?

## The Mental Model: Four Containers, Four Superpowers

Choosing the right data structure cuts both code size and runtime by orders of magnitude:

| Structure | Ordered? | Mutable? | Lookup Speed | Best Used For |
| :--- | :---: | :---: | :---: | :--- |
| `list` `[]` | Yes | Yes | $O(n)$ | Ordered sequences that grow or shrink |
| `tuple` `()` | Yes | No | $O(n)$ | Fixed records, coordinates, multiple return values |
| `set` `{}` | No | Yes | $O(1)$ | Deduplication, fast membership, set math |
| `dict` `{k: v}` | Yes (insertion) | Yes | $O(1)$ | Key-value lookup tables, JSON-like records |

## Lists: Dynamic Arrays With Slicing

```python
playlist = ["Intro", "Loops", "Functions", "OOP"]
playlist.append("Async")
first_two = playlist[:2]     # ['Intro', 'Loops']
reversed_copy = playlist[::-1]

print(playlist[-1], first_two)
```

## Tuples & Unpacking

Tuples lock down structure so you never accidentally mutate a record. Python lets you unpack them directly into variables—even swapping two values without a temp variable!

```python
a, b = 10, 20
a, b = b, a  # clean swap!

record = ("Asha", "Python", 98, "Hyderabad")
name, track, *details = record
print(name, track, details)  # Asha Python [98, 'Hyderabad']
```

## Sets: Instant Membership & Venn Math

Behind the scenes, `set` and `dict` use **hash tables**—jumping straight to an item's slot instead of scanning every element one by one.

```diagram
{
  "type": "memory",
  "title": "List Contiguous Refs vs Dict Hash Buckets",
  "caption": "A list stores contiguous object pointers (O(n) scan for 'in'), while a dict hashes keys directly to O(1) buckets.",
  "regions": [
    {
      "name": "list (Contiguous Refs)",
      "cells": [
        { "id": "arr0", "addr": "index [0]", "label": "slot 0", "value": "ptr -> 'Asha'", "tone": "accent" },
        { "id": "arr1", "addr": "index [1]", "label": "slot 1", "value": "ptr -> 'Ravi'", "tone": "accent" },
        { "id": "arr2", "addr": "index [2]", "label": "slot 2", "value": "ptr -> 'Meera'", "tone": "accent" }
      ]
    },
    {
      "name": "dict (Hash Table O(1))",
      "cells": [
        { "id": "b0", "addr": "hash('Asha') & 3", "label": "bucket 2", "value": "'Asha': 92", "tone": "emerald" },
        { "id": "b1", "addr": "hash('Ravi') & 3", "label": "bucket 0", "value": "'Ravi': 85", "tone": "emerald" },
        { "id": "b2", "addr": "empty slot", "label": "bucket 1", "value": "<empty>", "tone": "default" }
      ]
    }
  ],
  "pointers": [
    { "from": "arr0", "to": "b0", "label": "O(1) hash" },
    { "from": "arr1", "to": "b1", "label": "key lookup" }
  ]
}
```

```python
enrolled = {"Asha", "Ravi", "Meera"}
completed = {"Ravi", "Kiran"}

print("Pending:", enrolled - completed)   # {'Asha', 'Meera'}
print("Both:", enrolled & completed)      # {'Ravi'}
```

## Dictionaries: Fast Key-Value Mapping

```python
scores = {"Asha": 92, "Ravi": 85}

# Never crash on missing keys:
kiran_score = scores.get("Kiran", 0)

# Frequency counting in 2 lines:
counts = {}
for word in ["code", "read", "code", "ship"]:
    counts[word] = counts.get(word, 0) + 1
print(counts)  # {'code': 2, 'read': 1, 'ship': 1}
```

## Watch Out: `{}` Creates an Empty Dict, Not a Set!

`empty_dict = {}` creates a `dict`. To create an empty set, always write `empty_set = set()`. Also remember: doing `copy = original` only creates a second name for the **same** list—use `original.copy()` when you want an independent list.

## Key Takeaways

- `list` stores ordered, mutable sequences ($O(n)$ membership checks), whereas `tuple` locks down fixed records for safe unpacking.
- `set` and `dict` use **hash tables** for $O(1)$ average-time lookup, deduplication, and fast key-value mapping.
- Always write `set()` for an empty set (`{}` creates an empty `dict`), and use `.get(key, default)` to avoid `KeyError`.
- Assigning `b = a` aliases the same container; call `.copy()` (or `copy.deepcopy()`) when you need an independent copy.

## Related Chapters

- [Stdlib Essentials I](/book/python/stdlib-essentials) — upgrade to `Counter`, `defaultdict`, `deque`, and `copy.deepcopy`.
- [Big-O Complexity](/book/dsa/01-big-o-complexity) — understand why $O(1)$ vs $O(n)$ lookups matter at scale.
- [Hashing, Maps & Sets](/book/dsa/05-hashing-maps-sets) — see how hash functions, buckets, and collisions work under the hood.

## Practice

1. Remove duplicates from `["py", "js", "py", "c", "js"]` while keeping the original order.
2. Merge two dictionaries `defaults = {"theme": "dark", "font": 14}` and `user = {"font": 16}` using `defaults | user`.
3. Given two sets `frontend = {"HTML", "CSS", "JS"}` and `fullstack = {"HTML", "JS", "Python"}`, print languages unique to each set (`^`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Since Python 3.7+, `dict` preserves insertion order, so `dict.fromkeys()` deduplicates in $O(n)$ time while keeping original order:

```python
langs = ["py", "js", "py", "c", "js"]
unique_ordered = list(dict.fromkeys(langs))
print(unique_ordered)  # ['py', 'js', 'c']
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

The merge operator `|` (Python 3.9+) returns a new dict where keys on the right (`user`) override matching keys on the left (`defaults`):

```python
defaults = {"theme": "dark", "font": 14}
user = {"font": 16}
merged = defaults | user
print(merged)  # {'theme': 'dark', 'font': 16}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

The symmetric difference operator `^` returns elements present in either set, but not both:

```python
frontend = {"HTML", "CSS", "JS"}
fullstack = {"HTML", "JS", "Python"}
print(frontend ^ fullstack)  # {'CSS', 'Python'}
```

</details>
