---
title: "03. Sliding Window Technique"
order: 3
readTime: "7 min"
level: "Beginner"
---

# Sliding Window Technique

Why recalculate the sum of a 1,000-element subarray from scratch when you only moved one step to the right?

## The Mental Model: A Train Window Moving Down the Track

When a problem asks for a **contiguous subarray or substring** (e.g., "longest substring...", "maximum sum of size $k$"), a naive brute-force approach checks every `(start, end)` pair in $O(n^2)$ or $O(n^3)$.

Instead, imagine a sliding window frame `[left, right]` gliding over the array. Each step adds the new element entering on the right and subtracts the element leaving on the left. Because `left` and `right` only move forward, every element enters and leaves the window **at most once**—guaranteeing $O(n)$ total time.

## Fixed-Size Window: Maximum Sum of Size `k`

When the window length `k` is fixed, build the first window of size `k`, then slide by adding `nums[i]` and subtracting `nums[i - k]`.

```python
def max_subarray_sum_k(nums: list[int], k: int) -> int:
    if len(nums) < k or k <= 0:
        return 0
    window_sum = sum(nums[:k])
    best = window_sum

    for right in range(k, len(nums)):
        window_sum += nums[right] - nums[right - k]  # slide right by 1
        best = max(best, window_sum)
    return best
```

## Dynamic Window: Expand & Shrink

When the window size is unknown, `right` expands the window to include new elements. Whenever a constraint breaks (such as a duplicate character or sum exceeding target), a `while` loop advances `left` until the window becomes valid again.

```python
def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0

    for right, ch in enumerate(s):
        # If ch is inside the current window, jump left past its previous index
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
```

| Window Type | When to Use | Shrink Trigger | Time / Space |
| :--- | :--- | :--- | :--- |
| Fixed Window | Subarray of exact length $k$ | Every step (`right >= k`) | $O(n)$ / $O(1)$ |
| Dynamic Window | Longest/shortest valid subarray | Constraint violated (or met) | $O(n)$ / $O(k)$ |

Notice how `last_seen[ch] >= left` is crucial: a character seen *before* `left` is no longer inside our active window and should not force `left` backward.

## Watch Out: Negative Numbers Break Standard Dynamic Windows

Dynamic sliding window relies on **monotonicity**: expanding `right` must make a sum larger (or condition harder), and shrinking `left` must make it smaller. If an array contains **negative numbers**, adding an element can decrease the sum, breaking the shrink rule—for those problems, reach for **Prefix Sums + Hashmap** instead.

## Practice

1. Write `min_subarray_len(target, nums)` (all positive integers) to return the minimal length of a contiguous subarray whose sum is $\ge \text{target}$, or `0` if none exists.
2. Given a string `s` and integer `k`, find the length of the longest substring containing at most `k` distinct characters.
3. Given an array of `0`s and `1`s and integer `k`, find the maximum consecutive `1`s if you can flip at most `k` zeroes.
