---
title: "07. Lists, Tuples, Sets & Dictionaries"
order: 7
readTime: "11 min"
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

## Practice

1. Remove duplicates from `["py", "js", "py", "c", "js"]` while keeping the original order.
2. Merge two dictionaries `defaults = {"theme": "dark", "font": 14}` and `user = {"font": 16}` using `defaults | user`.
3. Given two sets `frontend = {"HTML", "CSS", "JS"}` and `fullstack = {"HTML", "JS", "Python"}`, print languages unique to each set (`^`).
