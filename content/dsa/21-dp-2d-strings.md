---
title: "21. Dynamic Programming II: 2D Grids & Strings"
order: 21
readTime: "9 min"
level: "Advanced"
---

# Dynamic Programming II: 2D Grids & Strings

How can comparing two 1,000-character strings—or packing a backpack with weight limits—reduce to filling a simple 2D table row by row?

## The Mental Model: Two Moving Cursors Form a 2D Table

Whenever a subproblem depends on **two dimensions**—such as `(row, col)` on a grid, `(i, j)` prefixes of two strings, or `(item_idx, remaining_capacity)`—your DP state becomes a 2D table `dp[i][j]`.

Even better, if row `i` only ever reads from row `i - 1` (and earlier in row `i`), you can **compress space from $O(m \cdot n)$ down to $O(n)$** using a single 1D array!

## Unique Paths on a Grid (with Space Optimization)

A robot moving only right or down reaches `(r, c)` either from above `(r - 1, c)` or from the left `(r, c - 1)`.

```python
def unique_paths(m: int, n: int) -> int:
    # 1D rolling row: dp[c] starts as top row of all 1s
    dp = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]  # dp[c] (from above) + dp[c-1] (from left)
    return dp[-1]
```

## Longest Common Subsequence (LCS)

For strings `s1` and `s2`, let `dp[i][j]` be the LCS length of prefixes `s1[:i]` and `s2[:j]`:
- If `s1[i - 1] == s2[j - 1]`: characters match! `dp[i][j] = 1 + dp[i - 1][j - 1]`.
- Otherwise: skip one character from either string: `max(dp[i - 1][j], dp[i][j - 1])`.

```python
def longest_common_subsequence(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
```

## 0/1 Knapsack: Loop Direction Matters!

In **0/1 Knapsack**, each item can be picked **at most once**. When compressing to a 1D `dp[cap]` array, you **must iterate `cap` backward** (`capacity` down to `weight`), so each item isn't reused multiple times in the same row!

```python
def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):  # backward -> 0/1 (at most once)
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]
```

| 2D DP Pattern | State `(i, j)` | Transition | Space-Optimized Loop |
| :--- | :--- | :--- | :--- |
| Grid Paths | `(row, col)` | `dp[r-1][c] + dp[r][c-1]` | Forward `c` |
| Two-String LCS / Edit Dist | `(len1, len2)` | Diagonal match vs max/min skip | Save `prev_diag` |
| 0/1 Knapsack | `(item, cap)` | Skip vs take `v + dp[c - w]` | **Backward** `c` |

## Watch Out: Forward Loop in 1D 0/1 Knapsack & Aliased Rows

Iterating `c` *forward* in `knapsack_01` quietly turns it into **Unbounded Knapsack** (reusing the same item infinitely!). Also, never create a 2D grid with `[[0] * n] * m`—that duplicates references to the *same* row list, so modifying `dp[0][1]` mutates every row at once! Always use `[[0] * n for _ in range(m)]`.

## Practice

1. Solve **Minimum Path Sum** on an `m x n` grid of positive costs in $O(n)$ space.
2. Implement **Edit Distance (Levenshtein)** between `word1` and `word2` supporting insert, delete, and replace in $O(m \cdot n)$ time.
3. Solve **Partition Equal Subset Sum** by reducing it to a 0/1 Knapsack subset-sum check for `sum(nums) // 2`.
