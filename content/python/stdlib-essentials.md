---
title: "08. Stdlib Essentials I"
order: 8
readTime: "12 min"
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

## Practice

1. Use `collections.Counter` to find the 3 most frequent words in a paragraph after splitting and lowercasing.
2. Time `fib(35)` without `@cache` vs with `@cache` using `functools.cache`.
3. Create a nested list `grid = [[1, 2], [3, 4]]`, clone it with `copy.copy` vs `copy.deepcopy`, mutate the clone, and observe the difference.
