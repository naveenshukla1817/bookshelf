---
title: "02. Variables, Types & Operators"
order: 2
readTime: "10 min"
level: "Beginner"
---

# Variables, Types & Operators

Why does `"5" + "5"` give `"55"` instead of `10`, and why does `0.1 + 0.2 == 0.3` return `False` in almost every programming language including Python?

## The Mental Model: Values Have Personalities

Every value in Python carries its own type, and the type decides what operators like `+` or `*` actually do. Adding two `int`s adds numbers; adding two `str`s glues text together; multiplying `"ha" * 3` repeats text (`"hahaha"`).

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

## Practice

1. Take a price string `"199.50"` and quantity `"3"`, convert them cleanly, and print the total formatted to 2 decimal places.
2. Slice `"programming"` to extract `"gram"` and reverse the entire string using `[::-1]`.
3. Write a one-line fallback using `or` that prints `"Anonymous"` when `nickname = ""`.
