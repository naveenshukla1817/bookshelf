---
title: "05. Hashing: Maps & Sets"
order: 5
readTime: "7 min"
level: "Beginner"
---

# Hashing: Maps & Sets

How can a Python dictionary find one user out of 10 million records in a single hop without checking the other 9,999,999?

## The Mental Model: Library Call Numbers

Searching a list is like reading every book spine on a shelf until you find the title ($O(n)$). A **hash table** (`dict` and `set` in Python, `unordered_map` in C++, `Map`/`Set` in JS) passes a key through a **hash function** that converts `"alice"` directly into an array bucket index—like a librarian turning a book title straight into `Shelf 42, Slot 3`.

When two different keys land on the same bucket (**collision**), the table resolves it using chaining (a bucket list) or open addressing (probing the next free slot). With a good hash function and load factor resizing, lookups, inserts, and deletes run in **$O(1)$ average time**.

## Frequency Counters & Two Sum in $O(n)$

Whenever you ask *"Have I seen this before?"* or *"How many times did this appear?"*, reach for a `set` or `dict`.

```python
from collections import Counter

def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # value -> index
    for i, x in enumerate(nums):
        complement = target - x
        if complement in seen:
            return [seen[complement], i]
        seen[x] = i
    return []

def is_anagram(s: str, t: str) -> bool:
    return len(s) == len(t) and Counter(s) == Counter(t)
```

Notice why `two_sum` checks `complement in seen` *before* inserting `seen[x] = i`: it prevents pairing an element with itself when `target = 2 * x`.

## Grouping Anagrams with Canonical Keys

To group items that share a hidden equivalence (like `"eat"`, `"tea"`, `"ate"`), map each item to a **canonical hashable key**—either its sorted tuple of characters or a 26-letter frequency tuple.

```python
from collections import defaultdict

def group_anagrams(words: list[str]) -> list[list[str]]:
    groups: dict[tuple[int, ...], list[str]] = defaultdict(list)
    for w in words:
        # 26-count tuple avoids O(k log k) sorting per word -> O(n * k) total
        freq = [0] * 26
        for ch in w:
            freq[ord(ch) - ord("a")] += 1
        groups[tuple(freq)].append(w)
    return list(groups.values())
```

| Structure | Stores | Average Lookup | Ordering |
| :--- | :--- | :--- | :--- |
| `set` | Unique hashable keys | $O(1)$ | Unordered |
| `dict` | Key $\to$ Value pairs | $O(1)$ | Insertion-ordered (Python 3.7+) |
| `Counter` | Item $\to$ frequency count | $O(1)$ | Insertion-ordered |

## Watch Out: Unhashable Keys & Worst-Case Collisions

In Python, **mutable** objects like `list` or `dict` cannot be dictionary keys or set elements (`TypeError: unhashable type`). Always convert lists to `tuple` before hashing. Also, `dict` operations are $O(1)$ *average*—adversarial hash collisions can degrade them to $O(n)$ worst case, though Python randomizes string hashes per process to defend against this.

## Practice

1. Write `longest_consecutive(nums)` to find the length of the longest consecutive integer sequence in $O(n)$ time using a `set` (hint: only start counting from numbers where `x - 1` is not in the set).
2. Implement `top_k_frequent_check(nums, k)` using `Counter` to return all elements appearing at least `k` times.
3. Given two integer arrays, return their intersection (unique elements present in both) in $O(n + m)$ time.
