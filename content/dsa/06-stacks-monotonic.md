---
title: "06. Stacks & Monotonic Stacks"
order: 6
readTime: "7 min"
level: "Beginner"
---

# Stacks & Monotonic Stacks

How can a simple stack solve "find the next taller building for every skyscraper in a city" in one $O(n)$ pass instead of $O(n^2)$?

## The Mental Model: A Stack of Cafeteria Plates

A **stack** obeys **LIFO** (Last-In, First-Out): you can only place a plate on top (`push` / `append`) and take a plate from the top (`pop`), both in $O(1)$.

Stacks shine whenever you must match the **most recently opened** unresolved item—like nested brackets, HTML tags, undo histories, or function call frames. A **monotonic stack** adds one rule: before pushing a new element, pop everything from the top that violates increasing (or decreasing) order.

## Valid Parentheses: Matching Most Recent Openers

```python
def is_valid_brackets(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []

    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0  # must have no unclosed openers left
```

## Monotonic Stack: Next Greater Element in $O(n)$

For each index `i`, we want the first element to its right that is strictly larger. Store **indices** on a monotonically decreasing stack: whenever a taller value `nums[i]` arrives, it becomes the Next Greater Element for every shorter waiting index on top of the stack.

```python
def next_greater_elements(nums: list[int]) -> list[int]:
    ans = [-1] * len(nums)
    stack: list[int] = []  # holds indices whose values are decreasing

    for i, val in enumerate(nums):
        while stack and val > nums[stack[-1]]:
            prev_idx = stack.pop()
            ans[prev_idx] = val
        stack.append(i)
    return ans
```

Why is a `while` loop inside a `for` loop still **$O(n)$ total**? Because each index is pushed onto `stack` once and popped at most once—at most $2n$ stack operations overall!

| Stack Variant | Order Maintained | Popped When | Classic Uses |
| :--- | :--- | :--- | :--- |
| Standard LIFO | None | Explicit match/return | Brackets, RPN calculator, DFS |
| Monotonic Decreasing | `stack[0] >= ... >= stack[-1]` | New value is **larger** | Next Greater Element, Daily Temperatures |
| Monotonic Increasing | `stack[0] <= ... <= stack[-1]` | New value is **smaller** | Largest Rectangle in Histogram |

## Watch Out: Popping an Empty Stack & Storing Values Instead of Indices

Calling `stack[-1]` or `stack.pop()` without checking `if stack:` raises `IndexError`. In monotonic stack problems, always push **indices** rather than raw values—you can always read `nums[idx]`, and having the index lets you compute distances (`i - prev_idx`) or write directly into `ans[prev_idx]`.

## Practice

1. Write `daily_temperatures(temps)` returning how many days you must wait after each day for a warmer temperature (or `0` if none).
2. Implement `eval_rpn(tokens)` to evaluate Reverse Polish Notation expressions like `["2", "1", "+", "3", "*"]` $\to 9$.
3. Modify `next_greater_elements` to handle a **circular** array (hint: loop `range(2 * n)` using `i % n`).
