---
title: "06. Stacks & Monotonic Stacks"
order: 6
readTime: "4 min"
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

```diagram
{
  "type": "memory",
  "title": "Monotonic Decreasing Stack Push/Pop Trace (nums = [8, 5, 2, 6])",
  "caption": "When val=6 arrives at index 3, indices 2 (val=2) and 1 (val=5) pop because 6 > 2 and 6 > 5; index 0 (val=8) stays.",
  "regions": [
    {
      "name": "Stack Before i=3 (val=6)",
      "cells": [
        { "id": "b2", "addr": "top", "label": "idx 2 (val 2)", "value": "pop < 6", "tone": "rose" },
        { "id": "b1", "addr": "mid", "label": "idx 1 (val 5)", "value": "pop < 6", "tone": "rose" },
        { "id": "b0", "addr": "bot", "label": "idx 0 (val 8)", "value": "keep", "tone": "emerald" }
      ]
    },
    {
      "name": "Stack After i=3",
      "cells": [
        { "id": "a1", "addr": "top", "label": "idx 3 (val 6)", "value": "pushed", "tone": "accent" },
        { "id": "a0", "addr": "bot", "label": "idx 0 (val 8)", "value": "kept", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "b2", "to": "a1", "label": "ans[2]=6" },
    { "from": "b1", "to": "a1", "label": "ans[1]=6" },
    { "from": "b0", "to": "a0", "label": "remains" }
  ]
}
```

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

## Key Takeaways

- **LIFO resolves nested structure**: stacks match the most recently opened bracket, call frame, or operator in $O(1)$ per push/pop.
- **Monotonic stacks run in $O(n)$ overall**: every index is pushed once and popped at most once, even with a nested `while` loop.
- **Store indices, not raw values**: keeping indices on the stack lets you compute spans (`i - prev_idx`) and populate `ans[prev_idx]`.
- **Choose increasing vs. decreasing order carefully**: decreasing stacks find the next greater element; increasing stacks find the next smaller boundary.

## Related Chapters

- [Queues, Deques & Circular Buffers](/book/dsa/07-queues-deques) — extending monotonic ordering to a double-ended queue for Sliding Window Maximum.
- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — how the implicit call stack behaves like an explicit LIFO stack.
- [C: Data Structures & Debugging](/book/c/12-data-structures-debugging) — implementing stacks and linked structures in C.

## Practice

1. Write `daily_temperatures(temps)` returning how many days you must wait after each day for a warmer temperature (or `0` if none).
2. Implement `eval_rpn(tokens)` to evaluate Reverse Polish Notation expressions like `["2", "1", "+", "3", "*"]` $\to 9$.
3. Modify `next_greater_elements` to handle a **circular** array (hint: loop `range(2 * n)` using `i % n`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Maintain a monotonically decreasing stack of day indices. When a warmer day `i` arrives (`temps[i] > temps[prev]`), pop `prev` and record `i - prev`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(n)$

```python
def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []
    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Push numbers onto `stack`. On an operator, pop the right operand `b` first, then the left operand `a` (crucial for `-` and `/`), and push the result. Note `int(a / b)` truncates toward zero in Python.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(n)$

```python
def eval_rpn(tokens: list[str]) -> int:
    stack: list[int] = []
    for tok in tokens:
        if tok in {"+", "-", "*", "/"}:
            b, a = stack.pop(), stack.pop()
            if tok == "+": stack.append(a + b)
            elif tok == "-": stack.append(a - b)
            elif tok == "*": stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[0]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Simulate two passes over the array using `i % n`, only pushing indices onto the stack during the first pass (`i < n`).

- **Time complexity**: $O(n)$
- **Space complexity**: $O(n)$

```python
def next_greater_circular(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [-1] * n
    stack: list[int] = []
    for i in range(2 * n):
        val = nums[i % n]
        while stack and val > nums[stack[-1]]:
            ans[stack.pop()] = val
        if i < n:
            stack.append(i)
    return ans
```

</details>
