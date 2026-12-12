---
title: "21. Dynamic Programming II: 2D Grids & Strings"
order: 21
readTime: "6 min"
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

## Key Takeaways

- **Two indices form a 2D state**: grids `(r, c)`, string prefixes `(i, j)`, and `(item, capacity)` naturally map to `dp[i][j]`.
- **Compress $O(m \cdot n)$ space to $O(n)$**: whenever row `i` only depends on row `i - 1`, overwrite a single 1D rolling array.
- **Mind the loop direction in 1D knapsack**: iterate capacity **backward** for 0/1 Knapsack (at most once) and **forward** for Unbounded Knapsack.
- **Avoid row aliasing in Python**: always allocate 2D grids with `[[0] * n for _ in range(m)]`, never `[[0] * n] * m`.

## Related Chapters

- [Dynamic Programming I: 1D DP](/book/dsa/20-dp-1d-memoization) — foundational 1D memoization and tabulation patterns.
- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — subsets and choices before converting to knapsack DP.
- [Capstone: DSA Pattern Recognition Playbook](/book/dsa/22-capstone-pattern-playbook) — spotting when constraints ($n \le 10^3$) signal 2D DP.

## Practice

1. Solve **Minimum Path Sum** on an `m x n` grid of positive costs in $O(n)$ space.
2. Implement **Edit Distance (Levenshtein)** between `word1` and `word2` supporting insert, delete, and replace in $O(m \cdot n)$ time.
3. Solve **Partition Equal Subset Sum** by reducing it to a 0/1 Knapsack subset-sum check for `sum(nums) // 2`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Maintain a 1D row `dp` of length `n`. Initialize the first row via prefix sums, then for each subsequent row update `dp[0] += grid[r][0]` and `dp[c] = grid[r][c] + min(dp[c], dp[c - 1])`.

- **Time complexity**: $O(m \cdot n)$
- **Space complexity**: $O(n)$

```python
def min_path_sum(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])
    dp = [0] * n
    dp[0] = grid[0][0]
    for c in range(1, n):
        dp[c] = dp[c - 1] + grid[0][c]
    for r in range(1, m):
        dp[0] += grid[r][0]
        for c in range(1, n):
            dp[c] = grid[r][c] + min(dp[c], dp[c - 1])
    return dp[-1]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Let `dp[i][j]` be the minimum edits to convert `word1[:i]` to `word2[:j]`. Base cases are `dp[i][0] = i` and `dp[0][j] = j`. When characters match, take `dp[i - 1][j - 1]`; otherwise take `1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])`.

- **Time complexity**: $O(m \cdot n)$
- **Space complexity**: $O(m \cdot n)$ (reducible to $O(\min(m, n))$)

```python
def min_distance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i
    for j in range(n + 1): dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If `total = sum(nums)` is odd, partitioning is impossible. Otherwise run 1D boolean 0/1 Knapsack for `target = total // 2` iterating `s` backward from `target` down to `num`.

- **Time complexity**: $O(n \cdot \text{target})$
- **Space complexity**: $O(\text{target})$

```python
def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            dp[s] = dp[s] or dp[s - x]
    return dp[target]
```

</details>
