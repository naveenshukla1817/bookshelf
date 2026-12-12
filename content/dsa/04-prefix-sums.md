---
title: "04. Prefix Sums & Difference Arrays"
order: 4
readTime: "6 min"
level: "Beginner"
---

# Prefix Sums & Difference Arrays

How can you answer 100,000 range-sum queries on a massive array in $O(1)$ per query—even when the array contains negative numbers?

## The Mental Model: Running Totals on a Receipt

Imagine tracking your cumulative bank balance after every transaction. To know how much you spent between Day 4 and Day 9, you don't re-add days 4 through 9—you simply subtract `balance[day 3]` from `balance[day 9]`.

A **prefix sum array** `pref` stores cumulative sums so any subarray sum `nums[l..r]` (inclusive) is computed in $O(1)$:
$$\text{sum}(l, r) = \text{pref}[r + 1] - \text{pref}[l]$$
Putting a leading `0` at `pref[0]` eliminates messy `if l == 0` edge cases.

## $O(1)$ Range Queries & Subarray Sum Equals `k`

```python
class RangeSumQuery:
    def __init__(self, nums: list[int]):
        self.pref = [0] * (len(nums) + 1)
        for i, x in enumerate(nums):
            self.pref[i + 1] = self.pref[i] + x

    def range_sum(self, left: int, right: int) -> int:
        return self.pref[right + 1] - self.pref[left]
```

Now combine prefix sums with a hashmap to count subarrays summing to `k`—even with negative numbers. If `current_prefix - prev_prefix == k`, then `prev_prefix == current_prefix - k`. Counting how many times `current_prefix - k` appeared earlier solves it in $O(n)$.

```python
from collections import defaultdict

def subarray_sum_equals_k(nums: list[int], k: int) -> int:
    counts = defaultdict(int)
    counts[0] = 1  # empty prefix before index 0
    prefix = 0
    ans = 0

    for x in nums:
        prefix += x
        ans += counts[prefix - k]
        counts[prefix] += 1
    return ans
```

## Difference Arrays: $O(1)$ Range Updates

A **difference array** is the exact inverse of a prefix sum. If you need to add `+5` to every element in `[l, r]` thousands of times, updating each element takes $O(n)$ per update. Instead, mark only the endpoints: `diff[l] += val` and `diff[r + 1] -= val`, then take a single prefix sum at the end.

```python
def apply_range_additions(n: int, updates: list[tuple[int, int, int]]) -> list[int]:
    diff = [0] * (n + 1)
    for l, r, val in updates:
        diff[l] += val
        if r + 1 < n:
            diff[r + 1] -= val

    # Reconstruct final array via prefix sum
    res = [0] * n
    running = 0
    for i in range(n):
        running += diff[i]
        res[i] = running
    return res
```

| Technique | Build / Update Cost | Query Cost | Best For |
| :--- | :--- | :--- | :--- |
| Prefix Sum | $O(n)$ build | $O(1)$ range sum | Static arrays, many range queries |
| Prefix + Hashmap | $O(n)$ total | — | Subarray sum equals `k` (with negatives) |
| Difference Array | $O(1)$ per range add | $O(n)$ final pass | Batch range additions before reading |

## Watch Out: Forgetting `counts[0] = 1`

In `subarray_sum_equals_k`, skipping `counts[0] = 1` misses every valid subarray that starts at index `0` (where `prefix == k` and `prefix - k == 0`). Always seed the hashmap with prefix sum `0` seen once!

## Key Takeaways

- **Prefix sums turn range queries into $O(1)$ subtraction**: using a `0`-padded `pref` array of length $n + 1$ removes `left == 0` boundary branches.
- **Prefix + hashmap handles negative numbers**: counting earlier occurrences of `prefix - k` solves subarray sum queries in $O(n)$ time.
- **Always seed `counts[0] = 1`**: an empty prefix of sum `0` is required to count valid subarrays starting at index `0`.
- **Difference arrays invert prefix sums**: batch range additions `[l, r] += val` take $O(1)$ per update and $O(n)$ to reconstruct at the end.

## Related Chapters

- [Sliding Window Technique](/book/dsa/03-sliding-window) — the $O(1)$-space alternative when elements are strictly positive.
- [Hashing: Maps & Sets](/book/dsa/05-hashing-maps-sets) — powering $O(1)$ lookups for `prefix - k` counts.
- [C++: STL Containers](/book/cpp/08-stl-containers) — building prefix arrays and hash maps with `std::vector` and `std::unordered_map`.

## Practice

1. Build a `pivot_index(nums)` function that finds the leftmost index where the sum of elements to its left equals the sum of elements to its right in $O(n)$ time and $O(1)$ space.
2. Given an array of `0`s and `1`s, find the maximum length of a contiguous subarray with an equal number of `0`s and `1`s (hint: treat `0` as `-1`).
3. Use a difference array to solve Corporate Flight Bookings: given `n` flights and bookings `(first, last, seats)`, return total seats booked per flight in $O(n + m)$.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Compute `total = sum(nums)` once, then maintain `left_sum`. At index `i`, the right sum is `total - left_sum - nums[i]`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def pivot_index(nums: list[int]) -> int:
    total = sum(nums)
    left_sum = 0
    for i, x in enumerate(nums):
        if left_sum == total - left_sum - x:
            return i
        left_sum += x
    return -1
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Map `0` to `-1` and `1` to `+1`. Equal `0`s and `1`s mean a subarray sum of `0`, so storing the **first index** each running prefix sum appeared lets us maximize `i - first_seen[prefix]`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(n)$

```python
def find_max_length(nums: list[int]) -> int:
    first_seen = {0: -1}
    prefix = best = 0
    for i, bit in enumerate(nums):
        prefix += 1 if bit == 1 else -1
        if prefix in first_seen:
            best = max(best, i - first_seen[prefix])
        else:
            first_seen[prefix] = i
    return best
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Convert 1-based flight indices `[first, last]` to 0-based `[first - 1, last - 1]`, apply `diff[l] += seats` and `diff[r + 1] -= seats`, then accumulate a prefix sum.

- **Time complexity**: $O(n + m)$ where $m = \text{len(bookings)}$
- **Space complexity**: $O(n)$

```python
def corp_flight_bookings(bookings: list[list[int]], n: int) -> list[int]:
    diff = [0] * (n + 1)
    for first, last, seats in bookings:
        diff[first - 1] += seats
        diff[last] -= seats
    res = [0] * n
    running = 0
    for i in range(n):
        running += diff[i]
        res[i] = running
    return res
```

</details>
