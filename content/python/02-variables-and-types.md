---
title: "03. Variables, Types & Operators"
order: 3
readTime: "4 min"
level: "Beginner"
---

# Variables, Types & Operators

Why does `"5" + "5"` give `"55"` instead of `10`, and why does `0.1 + 0.2 == 0.3` return `False` in almost every programming language including Python?

## The Mental Model: Values Have Personalities

Every value in Python carries its own type, and the type decides what operators like `+` or `*` actually do. Adding two `int`s adds numbers; adding two `str`s glues text together; multiplying `"ha" * 3` repeats text (`"hahaha"`).

```diagram
{
  "type": "memory",
  "title": "Name-to-Object Reference Binding",
  "caption": "Variables in Python are labels pointing to heap objects. Assigning b = a binds both names to the same int object until reassigned.",
  "regions": [
    {
      "name": "Namespace (Names)",
      "cells": [
        { "id": "n1", "label": "a", "value": "ref -> #1", "tone": "accent" },
        { "id": "n2", "label": "b", "value": "ref -> #1", "tone": "amber" },
        { "id": "n3", "label": "name", "value": "ref -> #2", "tone": "emerald" }
      ]
    },
    {
      "name": "Heap (Objects)",
      "cells": [
        { "id": "o1", "addr": "0x1040 (#1)", "label": "int", "value": "42", "tone": "accent" },
        { "id": "o2", "addr": "0x2088 (#2)", "label": "str", "value": "'CodeShelf'", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "n1", "to": "o1", "label": "a = 42" },
    { "from": "n2", "to": "o1", "label": "b = a" },
    { "from": "n3", "to": "o2", "label": "str" }
  ]
}
```

| Type | Example | What it stores | Mutable? |
| :--- | :--- | :--- | :--- |
| `int` | `42`, `-7` | Arbitrary-precision whole numbers | No |
| `float` | `3.14`, `0.5` | IEEE-754 floating-point decimals | No |
| `str` | `"CodeShelf"` | Unicode text sequences | No |
| `bool` | `True`, `False` | Logical truth values | No |
| `NoneType` | `None` | Intentional absence of a value | No |

## Numbers and Precision Traps

Python integers never overflow—you can compute `2 ** 500` effortlessly. Floats, however, are stored in binary, so `0.1 + 0.2` produces `0.30000000000000004`.

```python
print(10 / 4)    # 2.5  (true division always returns float)
print(10 // 4)   # 2    (floor division drops remainder)
print(10 % 4)    # 2    (modulo = remainder)
print(2 ** 5)    # 32   (exponent)

# For exact money/billing math, use Decimal instead of float:
from decimal import Decimal
print(Decimal("0.1") + Decimal("0.2"))  # 0.3
```

## Strings: Immutable and Sliceable

Strings behave like numbered rows of characters starting at index `0` (and `-1` from the end).

```python
word = "CodeShelf"
print(word[0], word[-1])     # C f
print(word[0:4])             # Code (stop index 4 is excluded)
print(word[4:])              # Shelf
print(word.lower().strip())  # clean casing & whitespace
```

## Truthiness & Short-Circuit Logic

In conditions, Python treats `0`, `0.0`, `""`, `[]`, `{}`, and `None` as **falsy**, and non-empty values as **truthy**.

```python
username = ""
display_name = username or "Guest"  # returns first truthy value: "Guest"

# Chained comparisons work just like math:
age = 22
if 18 <= age <= 65:
    print("Working age")
```

## Watch Out: `==` vs `is`

Use `==` to compare **values** (`a == b`) and `is` ONLY to check identity with `None` (`x is None`). Using `is` to compare strings or big integers can fail unpredictably because Python caches only small objects.

## Key Takeaways

- Built-in scalar types (`int`, `float`, `str`, `bool`, `NoneType`) are **immutable**—operations create new objects rather than mutating in place.
- Binary `float` arithmetic introduces tiny rounding errors (`0.1 + 0.2 != 0.3`); use `decimal.Decimal` for exact financial math.
- Strings support zero-based indexing, negative indices, and half-open `[start:stop]` slices.
- Use `==` to compare values and `is` strictly for singleton identity checks like `x is None`.

## Related Chapters

- [Python Foundations](/book/python/01-start) — review how indentation and dynamic name tags work.
- [Strings in Depth](/book/python/strings-in-depth) — dive deeper into UTF-8 `bytes`, raw strings, and f-string formatting.
- [Lists, Tuples, Sets & Dictionaries](/book/python/05-data-structures) — see how reference semantics affect mutable containers.

## Practice

1. Take a price string `"199.50"` and quantity `"3"`, convert them cleanly, and print the total formatted to 2 decimal places.
2. Slice `"programming"` to extract `"gram"` and reverse the entire string using `[::-1]`.
3. Write a one-line fallback using `or` that prints `"Anonymous"` when `nickname = ""`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Convert the price with `Decimal` (or `float`) and quantity with `int`, then format to two decimal places:

```python
from decimal import Decimal

price = Decimal("199.50")
qty = int("3")
total = price * qty
print(f"{total:.2f}")  # 598.50
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`"gram"` starts at index `3` and ends before index `7` (`[3:7]`), while `[::-1]` steps backward through the whole string:

```python
word = "programming"
print(word[3:7])   # gram
print(word[::-1])  # gnimmargorp
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

An empty string `""` is falsy, so `or` short-circuits to the right-hand fallback `"Anonymous"`:

```python
nickname = ""
print(nickname or "Anonymous")  # Anonymous
```

</details>
