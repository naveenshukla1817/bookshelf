---
title: "03. Sliding Window Technique"
order: 3
readTime: "6 min"
level: "Beginner"
---

# Sliding Window Technique

Why recalculate the sum of a 1,000-element subarray from scratch when you only moved one step to the right?

## The Mental Model: A Train Window Moving Down the Track

When a problem asks for a **contiguous subarray or substring** (e.g., "longest substring...", "maximum sum of size $k$"), a naive brute-force approach checks every `(start, end)` pair in $O(n^2)$ or $O(n^3)$.

Instead, imagine a sliding window frame `[left, right]` gliding over the array. Each step adds the new element entering on the right and subtracts the element leaving on the left. Because `left` and `right` only move forward, every element enters and leaves the window **at most once**—guaranteeing $O(n)$ total time.

## Fixed-Size Window: Maximum Sum of Size `k`

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "Sliding Window [L..R] of Size k = 3",
  "caption": "Active window [1..3] holds [5, 1, 8] (sum = 14). Next step adds nums[4]=2 and subtracts nums[1]=5.",
  "items": [
    { "label": "2", "sub": "[0]", "tone": "default" },
    { "label": "5", "sub": "[1]", "tone": "amber" },
    { "label": "1", "sub": "[2]", "tone": "accent" },
    { "label": "8", "sub": "[3]", "tone": "emerald" },
    { "label": "2", "sub": "[4]", "tone": "default" },
    { "label": "9", "sub": "[5]", "tone": "default" }
  ],
  "highlightRange": [1, 3],
  "pointersTop": [
    { "index": 1, "label": "L = 1", "tone": "amber" },
    { "index": 3, "label": "R = 3", "tone": "emerald" }
  ]
}
```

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

## Key Takeaways

- **Incremental updates beat recomputation**: add the incoming right element and drop the outgoing left element in $O(1)$ per slide.
- **Amortized $O(n)$ for dynamic windows**: even with an inner `while` loop, `left` never moves backward, so each index is visited at most twice.
- **Verify monotonicity**: dynamic shrink/expand rules require that expanding `right` and shrinking `left` shift the condition predictably.
- **Fallback for negative values**: use prefix sums plus a hashmap when negative numbers break window monotonicity.

## Related Chapters

- [Arrays & Two Pointers](/book/dsa/02-arrays-two-pointers) — the foundational pointer mechanics behind sliding windows.
- [Prefix Sums & Difference Arrays](/book/dsa/04-prefix-sums) — handling subarray sum queries when negative numbers exist.
- [Queues, Deques & Circular Buffers](/book/dsa/07-queues-deques) — solving Sliding Window Maximum in $O(n)$ with a monotonic deque.

## Practice

1. Write `min_subarray_len(target, nums)` (all positive integers) to return the minimal length of a contiguous subarray whose sum is $\ge \text{target}$, or `0` if none exists.
2. Given a string `s` and integer `k`, find the length of the longest substring containing at most `k` distinct characters.
3. Given an array of `0`s and `1`s and integer `k`, find the maximum consecutive `1`s if you can flip at most `k` zeroes.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Expand `right` to grow `window_sum`. As soon as `window_sum >= target`, shrink `left` in a `while` loop to find the tightest valid window ending at `right`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def min_subarray_len(target: int, nums: list[int]) -> int:
    left = 0
    window_sum = 0
    best = float("inf")
    for right, val in enumerate(nums):
        window_sum += val
        while window_sum >= target:
            best = min(best, right - left + 1)
            window_sum -= nums[left]
            left += 1
    return 0 if best == float("inf") else int(best)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Maintain character counts in a `dict`. Whenever `len(counts) > k`, decrement `s[left]`, delete the key when its count hits `0`, and advance `left`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(k)$ for the frequency map

```python
from collections import defaultdict

def longest_k_distinct(s: str, k: int) -> int:
    if k <= 0:
        return 0
    counts: dict[str, int] = defaultdict(int)
    left = best = 0
    for right, ch in enumerate(s):
        counts[ch] += 1
        while len(counts) > k:
            out = s[left]
            counts[out] -= 1
            if counts[out] == 0:
                del counts[out]
            left += 1
        best = max(best, right - left + 1)
    return best
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Track how many `0`s sit inside `[left..right]`. Whenever `zeros > k`, advance `left` until a zero leaves the window.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def longest_ones(nums: list[int], k: int) -> int:
    left = zeros = best = 0
    for right, bit in enumerate(nums):
        if bit == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

</details>
