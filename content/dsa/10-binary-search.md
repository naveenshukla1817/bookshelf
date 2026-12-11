---
title: "10. Binary Search & Search on Answer"
order: 10
readTime: "8 min"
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

## Practice

1. Write `search_rotated(nums, target)` to find `target` in a rotated sorted array with distinct elements in $O(\log n)$ time.
2. Given a sorted array with duplicates, use `lower_bound` twice (`target` and `target + 1`) to return `[first_idx, last_idx]` of `target`.
3. Solve Capacity To Ship Packages Within `D` Days using binary search on `[max(weights), sum(weights)]`.
