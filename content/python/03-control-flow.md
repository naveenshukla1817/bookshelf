---
title: "03. Control Flow & Loops"
order: 3
readTime: "10 min"
level: "Beginner"
---

# Control Flow & Loops

If you delete items from a list while looping over that same list, why does Python silently skip elements—and how do loops in Python secretly hide an `else` clause?

## The Mental Model: Loops Iterate Over Items, Not Counters

Unlike C where you manually bump `i++`, Python's `for` loop pulls items directly out of any sequence (`list`, `str`, `range`, file lines). Use `enumerate()` when you need both the index and the item, instead of `range(len(...))`.

```python
languages = ["Python", "HTML", "CSS"]

for index, lang in enumerate(languages, start=1):
    print(f"{index}. {lang}")
```

## Branching & Conditional Expressions

```python
score = 78
status = "Pass" if score >= 50 else "Retry"
print(status)  # Pass
```

Keep ternary expressions (`a if cond else b`) for short single-line assignments; use full `if / elif / else` blocks whenever multiple steps happen.

## `while`, `break`, `continue` and Loop `else`

- `break` exits the loop immediately.
- `continue` skips the rest of the current iteration and jumps to the next item.
- `else` on a loop runs **only if the loop finished naturally without hitting `break`**—perfect for search loops!

```python
numbers = [4, 7, 9, 12]
target = 10

for n in numbers:
    if n == target:
        print("Found target!")
        break
else:
    print("Target was not in the list.")
```

## `while` Loops for Unknown Step Counts

```python
attempts = 0
while attempts < 3:
    pin = input("PIN: ")
    if pin == "4321":
        print("Unlocked")
        break
    attempts += 1
else:
    print("Account locked")
```

## Watch Out: Never Mutate a List While Iterating Over It

Removing items mid-loop shifts remaining elements left while the loop index moves right, skipping neighbors! Always build a new filtered list or iterate over a copy (`items[:]`).

```python
nums = [1, 2, 3, 4, 5]
# Safe: build a fresh list
odds = [n for n in nums if n % 2 != 0]
```

## Practice

1. Write a search loop with `for ... else` that checks whether a list of emails contains `"admin@site.com"`.
2. Print a 5-row triangle pattern using `range(1, 6)` and string multiplication.
3. Build a number guessing loop using `while` that counts tries and stops when the user guesses right or types `"quit"`.
