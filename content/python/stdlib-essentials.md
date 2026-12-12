---
title: "08. Stdlib Essentials I"
order: 8
readTime: "4 min"
level: "Intermediate"
---

# Stdlib Essentials I

Why do seasoned Python engineers write 3 lines using `collections` and `itertools` instead of 25 lines of nested loops and manual `if key not in d:` checks—and why can `copy.copy()` silently corrupt a nested dictionary?

## The Mental Model: Batteries Included

Python ships with a rich **standard library** built right in. Before installing a third-party package or reinventing counters, caches, or combinations, check `collections`, `itertools`, `functools`, `copy`, `math`, and `random`.

| Module | Star Tools | Best Used For |
| :--- | :--- | :--- |
| `collections` | `Counter`, `defaultdict`, `deque`, `namedtuple` | Counting, grouping, fast queues, lightweight records |
| `itertools` | `chain`, `groupby`, `product`, `islice` | Lazy combinations, flattening, slicing streams |
| `functools` | `@cache`, `partial` | Memoizing pure functions, pre-filling arguments |
| `copy` | `copy`, `deepcopy` | Safe duplication of flat vs nested mutable data |
| `math` & `random` | `isqrt`, `gcd`, `choice`, `sample` | Exact math helpers & pseudo-random selection |

## `collections`: Smarter Containers

```python
from collections import Counter, defaultdict, deque, namedtuple

# Count frequencies in one line
votes = Counter(["py", "js", "py", "rust", "py"])
print(votes.most_common(2))  # [('py', 3), ('js', 1)]

# Auto-initialize missing keys without KeyError
groups = defaultdict(list)
for role, user in [("admin", "Ada"), ("dev", "Lin"), ("admin", "Sam")]:
    groups[role].append(user)

# O(1) appends and pops from BOTH ends (unlike list.pop(0) which is O(n))
queue = deque(["task1", "task2"], maxlen=3)
queue.appendleft("urgent")

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
```

## `itertools`, `functools`, `math` & `random`

```python
import itertools
import math
import random
from functools import cache, partial

# Lazy iterator combinations without building huge lists in memory
pairs = list(itertools.combinations(["A", "B", "C"], 2))  # [('A','B'), ('A','C'), ('B','C')]
flat = list(itertools.chain([1, 2], [3, 4]))              # [1, 2, 3, 4]

# Memoize expensive recursive or pure computations
@cache
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

# Freeze arguments to create specialized functions
base2 = partial(int, base=2)
print(base2("1010"), math.hypot(3, 4))  # 10 5.0
print(random.sample(["red", "blue", "green"], k=2))
```

## Watch Out: Shallow `copy()` vs `deepcopy()`

Calling `b = a.copy()` (or `list(a)`) only copies the **outer container**. If `a` holds nested lists or dicts, both `a` and `b` still share the exact same inner objects—mutating `b[0].append(99)` mutates `a[0]` too! Use `copy.deepcopy(a)` whenever nested mutable objects must stay independent. (Also never use `random` for passwords or tokens—use `secrets` instead.)

## Key Takeaways

- `collections` (`Counter`, `defaultdict`, `deque`) eliminates boilerplate frequency loops, missing-key checks, and slow `list.pop(0)` queues.
- `itertools` builds lazy combinations, products, and flattened streams without allocating massive intermediate lists.
- `@functools.cache` memoizes pure recursive or expensive lookups automatically, while `partial` pre-binds common arguments.
- `copy.copy()` only duplicates the outer container—use `copy.deepcopy()` when nested mutable lists or dicts must stay independent.

## Related Chapters

- [Lists, Tuples, Sets & Dictionaries](/book/python/05-data-structures) — master the core containers that `collections` extends.
- [Iterators, Generators & Decorators](/book/python/10-iterators-generators-decorators) — see how lazy iteration and decorators like `@cache` work internally.
- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — pair recursive algorithms with `@cache` memoization.

## Practice

1. Use `collections.Counter` to find the 3 most frequent words in a paragraph after splitting and lowercasing.
2. Time `fib(35)` without `@cache` vs with `@cache` using `functools.cache`.
3. Create a nested list `grid = [[1, 2], [3, 4]]`, clone it with `copy.copy` vs `copy.deepcopy`, mutate the clone, and observe the difference.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Lowercase and split the text, then pass the word list to `Counter(...).most_common(3)`:

```python
from collections import Counter

text = "Python is fast and Python is clean because clean code is easy to read"
top3 = Counter(text.lower().split()).most_common(3)
print(top3)  # [('is', 3), ('python', 2), ('clean', 2)]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Without `@cache`, naive `fib(35)` recomputes subproblems exponentially ($O(2^n)$); with `@cache`, each value `0..35` is computed once ($O(n)$):

```python
import time
from functools import cache

def fib_slow(n: int) -> int:
    return n if n < 2 else fib_slow(n - 1) + fib_slow(n - 2)

@cache
def fib_fast(n: int) -> int:
    return n if n < 2 else fib_fast(n - 1) + fib_fast(n - 2)

t0 = time.perf_counter()
fib_slow(35)
print(f"Without @cache: {time.perf_counter() - t0:.4f}s")

t1 = time.perf_counter()
fib_fast(35)
print(f"With @cache:    {time.perf_counter() - t1:.6f}s")
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`copy.copy` shares the inner `[1, 2]` list reference, so mutating the shallow clone leaks back into `grid`, whereas `copy.deepcopy` clones nested lists recursively:

```python
import copy

grid = [[1, 2], [3, 4]]
shallow = copy.copy(grid)
deep = copy.deepcopy(grid)

shallow[0].append(99)
deep[1].append(77)

print("Original:", grid)    # [[1, 2, 99], [3, 4]]  <-- mutated by shallow!
print("Deep:    ", deep)    # [[1, 2, 99], [3, 4, 77]]
```

</details>
