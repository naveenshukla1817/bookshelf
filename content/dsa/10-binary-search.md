---
title: "10. Binary Search & Search on Answer"
order: 10
readTime: "5 min"
level: "Intermediate"
---

# Binary Search & Search on Answer

Why do most developers struggle to write bug-free binary search on the first try—and how can the exact same idea find optimal speeds or capacities without even searching an array?

## The Mental Model: Splitting a Phone Book in Half

Every comparison in **binary search** eliminates half of the remaining candidates, cutting $1,000,000$ items down to $1$ in just $\sim 20$ steps ($O(\log n)$).

The secret to **zero infinite loops** is picking one strict **boundary invariant** and sticking to it:
- Maintain a **half-open** or **closed** search space `[lo, hi]`.
- Always compute `mid = lo + (hi - lo) // 2` (in C++/Java this also prevents `(lo + hi)` integer overflow).
- Make sure `lo` or `hi` **strictly shrinks** the interval on every branch—never set `lo = mid` with `mid = (lo + hi) // 2` unless `lo` can advance!

## Lower Bound Template: First True Condition

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "Binary Search Half-Space Elimination (target = 16)",
  "caption": "After mid=2 (val=8 < 16), indices [0..2] are eliminated. Search continues on active half [3..5] with mid=4 (16).",
  "items": [
    { "label": "2", "sub": "[0]", "tone": "default" },
    { "label": "5", "sub": "[1]", "tone": "default" },
    { "label": "8", "sub": "[2]", "tone": "rose" },
    { "label": "12", "sub": "[3]", "tone": "amber" },
    { "label": "16", "sub": "[4]", "tone": "emerald" },
    { "label": "23", "sub": "[5]", "tone": "amber" }
  ],
  "highlightRange": [3, 5],
  "pointersTop": [
    { "index": 3, "label": "lo=3", "tone": "amber" },
    { "index": 4, "label": "mid=4", "tone": "emerald" },
    { "index": 5, "label": "hi=5", "tone": "amber" }
  ]
}
```

Instead of memorizing five variants, express binary search as finding the **first index where `condition(mid)` is `True`** in a `[False, ..., False, True, ..., True]` range:

```python
def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)  # note hi = len(nums) handles "not found" cleanly
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid       # mid might be the answer; keep it in [lo, hi]
        else:
            lo = mid + 1   # mid is strictly too small; discard it
    return lo
```

Look how clean that is: when `lo == hi`, the loop exits and `lo` is the exact insertion index (matching Python's `bisect.bisect_left`).

## Searching a Rotated Sorted Array & Search on Answer

Even in a rotated sorted array like `[4, 5, 6, 7, 0, 1, 2]`, **at least one half** around `mid` is guaranteed to be normally sorted, letting us decide in $O(1)$ which half to discard.

Better yet, **Binary Search on Answer** works whenever you want the *minimum feasible capacity/speed* and `can_finish(x)` is monotonic:

```python
import math

def min_eating_speed(piles: list[int], h: int) -> int:
    def can_finish(speed: int) -> bool:
        hours = sum(math.ceil(p / speed) for p in piles)
        return hours <= h

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_finish(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
```

| Variant | Search Space | Condition | Complexity |
| :--- | :--- | :--- | :--- |
| Exact / Lower Bound | Indices `0 .. n` | `nums[mid] >= target` | $O(\log n)$ |
| Rotated Sorted Array | Indices `0 .. n - 1` | Check which half is sorted | $O(\log n)$ |
| Search on Answer | `[min_val, max_val]` | Monotonic `feasible(mid)` | $O(n \log(\text{range}))$ |

## Watch Out: Infinite Loops with `lo = mid`

If `lo = 2, hi = 3`, then `mid = 2 + (3 - 2) // 2 = 2`. If your `else` branch writes `lo = mid` instead of `lo = mid + 1`, `lo` stays `2` forever and your program hangs! Either use `lo = mid + 1` with `hi = mid`, or bias `mid = lo + (hi - lo + 1) // 2` when searching for the *last* `True`.

## Key Takeaways

- **Pick one boundary invariant and stick to it**: `lo < hi` with `hi = mid` and `lo = mid + 1` eliminates off-by-one bugs and infinite loops.
- **Avoid overflow and stalling**: `mid = lo + (hi - lo) // 2` ensures `mid < hi`, so `hi = mid` always shrinks the search space.
- **Lower bound generalizes to `[False...False, True...True]`**: use it to find insertion points, first/last occurrences, and peak boundaries.
- **Binary Search on Answer**: any problem asking for minimum/maximum feasible capacity with a monotonic `can_finish(x)` check runs in $O(n \log R)$.

## Related Chapters

- [Arrays & Two Pointers](/book/dsa/02-arrays-two-pointers) — linear $O(n)$ scans vs. logarithmic $O(\log n)$ halving on sorted arrays.
- [Sorting Algorithms Deep Dive](/book/dsa/11-sorting-algorithms) — sorting unsorted inputs to unlock binary search.
- [Binary Search Trees (BST)](/book/dsa/13-binary-search-trees) — dynamic tree structures built on the same binary halving invariant.

## Practice

1. Write `search_rotated(nums, target)` to find `target` in a rotated sorted array with distinct elements in $O(\log n)$ time.
2. Given a sorted array with duplicates, use `lower_bound` twice (`target` and `target + 1`) to return `[first_idx, last_idx]` of `target`.
3. Solve Capacity To Ship Packages Within `D` Days using binary search on `[max(weights), sum(weights)]`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

At every `mid`, either `nums[lo] <= nums[mid]` (left half is sorted) or the right half `[mid..hi]` is sorted. Check if `target` lies inside the sorted half to decide which side to keep.

- **Time complexity**: $O(\log n)$
- **Space complexity**: $O(1)$

```python
def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`left = lower_bound(nums, target)` finds the first index $\ge \text{target}$. If `left == len(nums)` or `nums[left] != target`, return `[-1, -1]`; otherwise `lower_bound(nums, target + 1) - 1` is the last occurrence.

- **Time complexity**: $O(\log n)$
- **Space complexity**: $O(1)$

```python
def search_range(nums: list[int], target: int) -> list[int]:
    left = lower_bound(nums, target)
    if left == len(nums) or nums[left] != target:
        return [-1, -1]
    right = lower_bound(nums, target + 1) - 1
    return [left, right]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Binary search the minimum ship capacity `cap` between `max(weights)` (minimum to carry the heaviest package) and `sum(weights)` (ship everything in 1 day).

- **Time complexity**: $O(n \log(\text{sum(weights)}))$
- **Space complexity**: $O(1)$

```python
def ship_within_days(weights: list[int], days: int) -> int:
    def can_ship(cap: int) -> bool:
        used_days, load = 1, 0
        for w in weights:
            if load + w > cap:
                used_days += 1
                load = 0
            load += w
        return used_days <= days

    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_ship(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
```

</details>
