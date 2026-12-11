---
title: "11. Sorting Algorithms Deep Dive"
order: 11
readTime: "8 min"
level: "Intermediate"
---

# Sorting Algorithms Deep Dive

Why does Python's built-in `sorted()` combine Merge Sort and Insertion Sort—and when can Counting Sort beat both by breaking the $O(n \log n)$ barrier?

## The Mental Model: Organizing a Deck of Cards

Sorting turns chaotic data into structure so two pointers, binary search, and greedy intervals work immediately.
- **Insertion Sort ($O(n^2)$)**: Like sorting playing cards in your hand—pick the next card and slide it left into place. Slow on huge random arrays, but **$O(n)$ blazing fast** on tiny ($n \le 32$) or nearly sorted arrays.
- **Merge Sort ($O(n \log n)$)**: Split the array in half recursively, then zip two sorted halves together. Always $O(n \log n)$ and **stable**, at the cost of $O(n)$ extra memory.
- **Quick Sort ($O(n \log n)$ average)**: Partition elements around a pivot in place ($O(\log n)$ stack space), though a bad pivot causes $O(n^2)$ worst case.

## Merge Sort: Divide, Conquer & Preserve Stability

A sort is **stable** if equal elements keep their original relative order—essential when sorting records by one key after another (e.g., sort by name, then by grade).

```python
def merge_sort(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    return merge(left, right)

def merge(left: list[int], right: list[int]) -> list[int]:
    res: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # <= preserves stability!
            res.append(left[i])
            i += 1
        else:
            res.append(right[j])
            j += 1
    res.extend(left[i:])
    res.extend(right[j:])
    return res
```

## Quick Sort & Counting Sort

Comparison-based sorts cannot beat $\Omega(n \log n)$ in the worst case. **Counting Sort** skips comparisons altogether when keys are integers in a small range `[0..k]`, running in **$O(n + k)$** linear time!

```python
def counting_sort(nums: list[int], max_val: int) -> list[int]:
    counts = [0] * (max_val + 1)
    for x in nums:
        counts[x] += 1
    res: list[int] = []
    for val, freq in enumerate(counts):
        res.extend([val] * freq)
    return res
```

| Algorithm | Best | Average | Worst | Extra Space | Stable? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Insertion Sort | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Yes |
| Merge Sort | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Yes |
| Quick Sort | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | No |
| Counting Sort | $O(n + k)$ | $O(n + k)$ | $O(n + k)$ | $O(n + k)$ | Yes (with prefix sums) |

In practice, Python's **Timsort** (`list.sort()` / `sorted()`) uses Insertion Sort on small natural runs and merges them—giving $O(n \log n)$ worst case and stability out of the box. Use `key=lambda x: (x[1], -x[0])` for clean multi-key custom sorting.

## Watch Out: `list.sort()` Returns `None` & Quick Sort Worst Case

Calling `x = nums.sort()` sets `x` to `None` because `.sort()` mutates in place; use `sorted(nums)` if you need a new list. Also, implementing Quick Sort with `pivot = nums[0]` on an *already sorted* array hits $O(n^2)$ and can trigger `RecursionError`—always pick a **random pivot**.

## Practice

1. Implement randomized `quicksort(nums)` using Lomuto or 3-way partitioning and verify it handles duplicate values smoothly.
2. Sort a list of `(name, score)` tuples descending by `score`, breaking ties ascending by `name`, using Python's `sorted(..., key=...)`.
3. Modify `merge` to count **inversions** (pairs `i < j` with `nums[i] > nums[j]`) in $O(n \log n)$ time.
