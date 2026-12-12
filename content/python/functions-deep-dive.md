---
title: "06. Functions Deep Dive"
order: 6
readTime: "5 min"
level: "Beginner"
---

# Functions Deep Dive

How can a Python function remember a private counter long after the outer function that created it has already returned—and why does writing `count += 1` inside an inner function suddenly crash with `UnboundLocalError`?

## The Mental Model: Functions as First-Class Citizens

In Python, functions are **objects** just like integers or strings. You can assign a function to a variable, store it in a list, pass it as an argument to another function, or return a brand-new function from inside a function.

| Concept | What It Does | When to Use It |
| :--- | :--- | :--- |
| Higher-order function | Accepts or returns a function | Callbacks, custom sorting, pipelines |
| Closure | Inner function remembers outer variables | Stateful factories without a full class |
| `nonlocal` / `global` | Rebinds an enclosing or module variable | Modifying outer state from a closure |
| Recursion | Function calls itself toward a base case | Trees, nested directories, divide-and-conquer |

## Higher-Order Functions: `sorted`, `map`, `filter`, `zip`

Built-in functions accept other functions (or `lambda` expressions) to customize behavior cleanly:

```python
students = [("Maya", 88), ("Liam", 95), ("Zoe", 91)]

# Sort by score (index 1), highest first
ranked = sorted(students, key=lambda s: s[1], reverse=True)

names = ["maya", "liam", "zoe"]
scores = [88, 95, 91]

# Pair elements together with zip
report = [f"{n.title()}: {s}" for n, s in zip(names, scores)]

# Filter & transform with built-ins (or comprehensions)
honors = list(filter(lambda s: s[1] >= 90, students))
upper_names = list(map(str.upper, names))
```

## Closures and `nonlocal` vs `global`

A **closure** happens when an inner function captures variables from its enclosing scope. Reading an outer variable works automatically, but **reassigning** it requires `nonlocal` (for an enclosing function) or `global` (for module scope).

```python
def make_counter(start: int = 0):
    count = start

    def increment(step: int = 1) -> int:
        nonlocal count  # Without this, `count += step` raises UnboundLocalError!
        count += step
        return count

    return increment


visits = make_counter(10)
print(visits())   # 11
print(visits(5))  # 16
```

Each call to `make_counter` creates an independent `count` cell—avoid `global` whenever a parameter, return value, or closure can keep state local.

```diagram
{
  "type": "memory",
  "title": "Call Frame & Closure LEGB Scope",
  "caption": "increment() looks up names in L -> E -> G -> B order. nonlocal count binds to a persistent heap cell shared across calls.",
  "regions": [
    {
      "name": "LEGB Lookup Order",
      "cells": [
        { "id": "l1", "addr": "1. Local (L)", "label": "step", "value": "1", "tone": "emerald" },
        { "id": "l2", "addr": "2. Enclosing (E)", "label": "nonlocal count", "value": "cell ->", "tone": "amber" },
        { "id": "l3", "addr": "3. Global (G)", "label": "make_counter", "value": "fn", "tone": "accent" },
        { "id": "l4", "addr": "4. Built-in (B)", "label": "len, print", "value": "builtins", "tone": "default" }
      ]
    },
    {
      "name": "Heap / Closure Cell",
      "cells": [
        { "id": "h1", "addr": "0x3010", "label": "increment", "value": "local frame", "tone": "emerald" },
        { "id": "h2", "addr": "0x3048 (cell)", "label": "count", "value": "10 -> 11", "tone": "amber" },
        { "id": "h3", "addr": "0x3090", "label": "__closure__", "value": "(cell,)", "tone": "accent" }
      ]
    }
  ],
  "pointers": [
    { "from": "l1", "to": "h1", "label": "arg" },
    { "from": "l2", "to": "h2", "label": "mutates" },
    { "from": "l3", "to": "h3", "label": "returns" }
  ]
}
```

## Recursion with Base Cases

Recursion solves self-similar problems by breaking them into a **base case** (stops immediately) and a **recursive step** (shrinks the problem):

```python
def sum_nested(items: list) -> int:
    total = 0
    for item in items:
        if isinstance(item, list):
            total += sum_nested(item)  # recursive step
        else:
            total += item              # base case
    return total


print(sum_nested([1, [2, [3, 4]], 5]))  # 15
```

## Watch Out: Missing Base Case & Late-Binding Loops

Forgetting a base case causes `RecursionError: maximum recursion depth exceeded` (Python's default limit is 1,000 frames). Also watch out when building closures inside a `for` loop: `funcs = [lambda: i for i in range(3)]` binds to the loop variable `i` itself, so all three functions return `2`! Capture the value explicitly with a default argument: `lambda i=i: i`.

## Key Takeaways

- Functions are first-class objects in Python—you can pass them into `sorted()`, `map()`, and `filter()`, or return them from factory functions.
- **Closures** capture enclosing variables across calls; declare `nonlocal` before rebinding an outer function's variable inside an inner function.
- Every recursive function needs a clear **base case** and a **recursive step** that shrinks the problem within Python's default 1,000-frame stack limit.
- Avoid late-binding loop bugs in lambdas by capturing loop variables explicitly (`lambda i=i: i`).

## Related Chapters

- [Functions & Scope](/book/python/04-functions) — review `*args`, `**kwargs`, and the LEGB rule basics.
- [Iterators, Generators & Decorators](/book/python/10-iterators-generators-decorators) — see how closures power `@decorator` wrappers.
- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — apply call-stack thinking to trees and backtracking problems.

## Practice

1. Write a closure `make_multiplier(factor)` that returns a function multiplying any number by `factor`, and test `double = make_multiplier(2)`.
2. Sort a list of dictionaries `[{"name": "Pen", "price": 1.5}, {"name": "Book", "price": 12}]` by `"price"` descending using `sorted(..., key=...)`.
3. Write a recursive function `countdown(n)` that prints `n` down to `1` and then `"Liftoff!"`, making sure it stops cleanly when `n <= 0`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`multiply` closes over `factor`, remembering its value even after `make_multiplier` returns:

```python
def make_multiplier(factor: float):
    def multiply(value: float) -> float:
        return value * factor
    return multiply

double = make_multiplier(2)
print(double(7))  # 14
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Extract `"price"` in the `key` lambda and pass `reverse=True` to sort highest-to-lowest without mutating the original list:

```python
items = [{"name": "Pen", "price": 1.5}, {"name": "Book", "price": 12}]
by_price = sorted(items, key=lambda item: item["price"], reverse=True)
print(by_price)  # [{'name': 'Book', 'price': 12}, {'name': 'Pen', 'price': 1.5}]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Checking `if n <= 0:` first guarantees the recursion always terminates:

```python
def countdown(n: int) -> None:
    if n <= 0:
        print("Liftoff!")
        return
    print(n)
    countdown(n - 1)

countdown(3)
```

</details>
