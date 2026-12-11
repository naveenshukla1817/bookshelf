---
title: "09. Comprehensions & String Processing"
order: 9
readTime: "10 min"
level: "Intermediate"
---

# Comprehensions & String Processing

How do experienced Python developers replace 6-line `for` loops that build filtered lists or lookup maps with a single crisp expression—without sacrificing readability?

## The Mental Model: Describe What You Want, Not How to Append It

Comprehensions read almost like English: `[transform for item in source if condition]`. Instead of creating an empty list and calling `.append()` repeatedly, you declare the finished collection in one place.

```python
prices = [120, 45, 300, 80]

# Discounted prices only for items >= 100
discounted = [round(p * 0.9, 2) for p in prices if p >= 100]
print(discounted)  # [108.0, 270.0]

# Dict and Set comprehensions work the exact same way:
lengths = {word: len(word) for word in ["python", "java", "cpp"]}
initials = {name[0].upper() for name in ["asha", "arjun", "ravi"]}
print(lengths, initials)
```

## Generator Expressions: Zero-Memory Pipelines

Swap `[]` for `()` when passing directly to `sum()`, `any()`, `all()`, or `max()`. It processes items one-by-one without allocating a massive temporary list.

```python
has_long_word = any(len(w) > 8 for w in ["code", "algorithm", "loop"])
total_squares = sum(n * n for n in range(1, 10001))
print(has_long_word, total_squares)
```

## Real-World String Cleaning & Formatting

Strings are immutable, so methods like `.strip()`, `.replace()`, and `.split()` always return fresh strings—meaning you can chain them cleanly.

```python
dirty_csv = "  Asha , PYTHON , 95 \n"
name, lang, score = [col.strip() for col in dirty_csv.split(",")]
lang = lang.title()

# f-string mini-language: alignment + precision + debug `=`
print(f"{name:<10} | {lang:<8} | {int(score):03d}")
print(f"{score=}")  # prints: score='95'
```

## Watch Out: Nested Comprehensions Can Hurt Readability

If your comprehension needs two `if` clauses and nested `for` loops, stop! Writing a clean multi-line `for` loop with a helper function is far easier to debug six months later.

## Practice

1. Convert `["  alice@MAIL.com ", "BOB@mail.COM  "]` into clean lowercase emails using one list comprehension.
2. Invert `{"python": 1, "html": 2, "css": 3}` into `{1: "python", ...}` with a dict comprehension.
3. Use `any(...)` and `all(...)` with generator expressions to check if all numbers in `[12, 18, 25]` are positive and any is above `20`.
