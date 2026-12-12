---
title: "04. Control Flow & Loops"
order: 4
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Control Flow Branch & Loop Else",
  "caption": "break exits the loop immediately and skips the else clause; exhausting all items without break triggers else.",
  "nodes": [
    { "label": "Start Loop", "sub": "for n in numbers", "tone": "accent" },
    { "label": "Check Item", "sub": "if n == target", "tone": "amber" },
    { "label": "Match -> break", "sub": "skips else block", "tone": "emerald" },
    { "label": "No Break Hit", "sub": "runs loop else:", "tone": "rose" }
  ],
  "edges": ["next n", "found", "exhausted"]
}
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

## Key Takeaways

- Use `for` loops with `enumerate()` to iterate directly over items and indices instead of manual `range(len(...))` counters.
- `break` exits the nearest loop, `continue` skips to the next iteration, and a loop's `else:` clause runs **only** when no `break` occurred.
- Never remove or insert elements in a list while iterating over it directly—build a new filtered list or iterate over a copy.

## Related Chapters

- [Variables, Types & Operators](/book/python/02-variables-and-types) — review truthiness and chained comparison operators.
- [Comprehensions & String Processing](/book/python/06-comprehensions-strings) — replace append-heavy `for` loops with concise comprehensions.
- [Iterators, Generators & Decorators](/book/python/10-iterators-generators-decorators) — understand the iterator protocol powering every `for` loop.

## Practice

1. Write a search loop with `for ... else` that checks whether a list of emails contains `"admin@site.com"`.
2. Print a 5-row triangle pattern using `range(1, 6)` and string multiplication.
3. Build a number guessing loop using `while` that counts tries and stops when the user guesses right or types `"quit"`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`break` runs on a match; if the loop checks every email without breaking, the `else` branch reports that it was missing:

```python
emails = ["user@site.com", "dev@site.com", "admin@site.com"]

for email in emails:
    if email == "admin@site.com":
        print("Admin found!")
        break
else:
    print("Admin not found.")
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`range(1, 6)` yields `1, 2, 3, 4, 5`, and `"*" * row` repeats the asterisk string `row` times:

```python
for row in range(1, 6):
    print("*" * row)
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use an infinite `while True:` loop with explicit exit paths for `"quit"` and a winning guess:

```python
secret = 7
tries = 0

while True:
    raw = input("Guess 1-10 (or 'quit'): ").strip()
    if raw.lower() == "quit":
        print("Goodbye!")
        break
    tries += 1
    if int(raw) == secret:
        print(f"Correct in {tries} tries!")
        break
    print("Try again.")
```

</details>
