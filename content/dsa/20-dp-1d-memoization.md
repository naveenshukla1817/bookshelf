---
title: "20. Dynamic Programming I: 1D DP"
order: 20
readTime: "5 min"
level: "Advanced"
---

# Dynamic Programming I: 1D DP

Why does naive recursive Fibonacci take billions of calls for `n = 50`—and how does caching one answer per subproblem drop that to 50 steps?

## The Mental Model: Remembering What You Already Computed

**Dynamic Programming (DP)** applies when a problem has two traits:
1. **Optimal Substructure**: The best answer for `n` builds cleanly from best answers for smaller states (`n - 1`, `n - 2`, etc.).
2. **Overlapping Subproblems**: Naive recursion recomputes the exact same state (`fib(3)`) exponentially many times.

DP is just **recursion + memory** (top-down **memoization**), or filling a small table in dependency order from base cases up (bottom-up **tabulation**).

## Top-Down Memoization vs. Bottom-Up Tabulation

Let's compare both styles on **Climbing Stairs** (1 or 2 steps at a time) and **House Robber** (maximize loot without robbing adjacent houses):

```python
from functools import cache

# Top-Down Memoization: natural recursive thinking + @cache
def climb_stairs_memo(n: int) -> int:
    @cache
    def dp(i: int) -> int:
        if i <= 2:
            return i
        return dp(i - 1) + dp(i - 2)
    return dp(n)

# Bottom-Up Tabulation + O(1) Space Optimization
def rob_houses(nums: list[int]) -> int:
    prev2, prev1 = 0, 0  # dp[i-2], dp[i-1]
    for money in nums:
        # Either skip current house (prev1) or rob it + best from i-2
        curr = max(prev1, prev2 + money)
        prev2, prev1 = prev1, curr
    return prev1
```

## Coin Change: Unbounded 1D DP

When greedy fails (coins `[1, 3, 4]`, amount `6`), `dp[a]` stores the minimum coins needed to make amount `a`.

```python
def coin_change(coins: list[int], amount: int) -> int:
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0

    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1
```

| Approach | Direction | Pros | Cons |
| :--- | :--- | :--- | :--- |
| Top-Down (`@cache`) | `n -> 0` | Computes only needed states; easy to write | Recursion stack overhead |
| Bottom-Up (`dp[]`) | `0 -> n` | No recursion limit; easy $O(1)$ space compression | Must order loops carefully |

## Watch Out: Missing Base Cases & Overflowing Sentinels

In `coin_change`, initializing `dp` with `float("inf")` works in Python, or `amount + 1` keeps everything cleanly `int`—just never forget `dp[0] = 0`! Also, when writing `@cache` inside a function, avoid passing unhashable `list` arguments as state parameters; pass integer indices instead.

## Key Takeaways

- **DP = optimal substructure + overlapping subproblems**: cache each state's result once so exponential recursion collapses to polynomial time.
- **Top-down (`@cache`) vs. bottom-up (`dp[]`)**: memoization writes naturally from recurrence relations, while tabulation avoids recursion limits and unlocks $O(1)$ space rolling variables.
- **Define the state and base case explicitly**: every bug in 1D DP traces back to unclear `dp[i]` meaning or a missing `dp[0]` seed.
- **Use hashable parameters with `@cache`**: pass integer indices rather than slices or lists to avoid `TypeError` and $O(n)$ copying.

## Related Chapters

- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — understanding the raw recursive tree before adding memoization.
- [Greedy Algorithms](/book/dsa/19-greedy-algorithms) — recognizing when DP is needed because greedy counterexamples fail.
- [Dynamic Programming II: 2D Grids & Strings](/book/dsa/21-dp-2d-strings) — extending 1D recurrences to two-dimensional tables.

## Practice

1. Write `min_cost_climbing_stairs(cost)` where you can start at index `0` or `1` and pay `cost[i]` to climb 1 or 2 steps.
2. Solve **House Robber II** where the houses are arranged in a **circle** (hint: take `max(rob(nums[:-1]), rob(nums[1:]))`).
3. Write **Longest Increasing Subsequence (LIS)** in $O(n^2)$ 1D DP where `dp[i]` is the LIS ending at index `i`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Let `dp[i]` be the minimum cost to reach step `i` (top is `len(cost)`). Using two rolling variables `prev2` and `prev1` gives $O(1)$ space.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def min_cost_climbing_stairs(cost: list[int]) -> int:
    prev2 = prev1 = 0
    for i in range(2, len(cost) + 1):
        curr = min(prev1 + cost[i - 1], prev2 + cost[i - 2])
        prev2, prev1 = prev1, curr
    return prev1
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Houses `0` and `n - 1` cannot both be robbed, so either exclude the last house (`nums[:-1]`) or exclude the first house (`nums[1:]`), and handle `len(nums) == 1` directly.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$ (if using index bounds instead of slicing)

```python
def rob_circle(nums: list[int]) -> int:
    if len(nums) == 1:
        return nums[0]

    def rob_linear(lo: int, hi: int) -> int:
        prev2 = prev1 = 0
        for i in range(lo, hi):
            prev2, prev1 = prev1, max(prev1, prev2 + nums[i])
        return prev1

    return max(rob_linear(0, len(nums) - 1), rob_linear(1, len(nums)))
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Initialize `dp = [1] * len(nums)`. For each `i`, check all `j < i`: if `nums[j] < nums[i]`, extend `dp[i] = max(dp[i], dp[j] + 1)`.

- **Time complexity**: $O(n^2)$ (can be improved to $O(n \log n)$ with patience sorting + binary search)
- **Space complexity**: $O(n)$

```python
def length_of_lis(nums: list[int]) -> int:
    if not nums:
        return 0
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
```

</details>
