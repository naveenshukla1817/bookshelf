---
title: "11. Sorting Algorithms Deep Dive"
order: 11
readTime: "5 min"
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

## Key Takeaways

- **Comparison sorts have an $\Omega(n \log n)$ lower bound**: Merge Sort and Timsort guarantee $O(n \log n)$ worst-case time and stability.
- **Quick Sort wins on cache locality and $O(\log n)$ space**: always pick a randomized pivot to avoid $O(n^2)$ degradation on sorted inputs.
- **Counting/Radix Sort break $O(n \log n)$**: when keys are bounded integers in `[0..k]`, counting frequencies runs in $O(n + k)$.
- **Stability preserves tie-breaking order**: using `<=` in Merge Sort's merge step keeps equal keys in their original sequence.

## Related Chapters

- [Binary Search & Search on Answer](/book/dsa/10-binary-search) — querying sorted arrays in $O(\log n)$ after sorting.
- [Heaps & Priority Queues](/book/dsa/14-heaps-priority-queues) — getting Top-K in $O(n \log k)$ without sorting all $n$ elements.
- [C++: STL Part 2](/book/cpp/stl-part-2) — `std::sort`, `std::stable_sort`, and custom comparators in C++.

## Practice

1. Implement randomized `quicksort(nums)` using Lomuto or 3-way partitioning and verify it handles duplicate values smoothly.
2. Sort a list of `(name, score)` tuples descending by `score`, breaking ties ascending by `name`, using Python's `sorted(..., key=...)`.
3. Modify `merge` to count **inversions** (pairs `i < j` with `nums[i] > nums[j]`) in $O(n \log n)$ time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

3-way (Dutch National Flag) partitioning splits elements into `< pivot`, `== pivot`, and `> pivot`. Equal elements stay grouped in the middle and never recurse again, avoiding $O(n^2)$ on inputs full of duplicates.

- **Time complexity**: $O(n \log n)$ expected ($O(n)$ when all elements are equal)
- **Space complexity**: $O(\log n)$ expected recursion stack

```python
import random

def quicksort_3way(nums: list[int], lo: int = 0, hi: int | None = None) -> None:
    if hi is None:
        hi = len(nums) - 1
    if lo >= hi:
        return
    pivot = nums[random.randint(lo, hi)]
    lt, i, gt = lo, lo, hi
    while i <= gt:
        if nums[i] < pivot:
            nums[lt], nums[i] = nums[i], nums[lt]
            lt += 1; i += 1
        elif nums[i] > pivot:
            nums[i], nums[gt] = nums[gt], nums[i]
            gt -= 1
        else:
            i += 1
    quicksort_3way(nums, lo, lt - 1)
    quicksort_3way(nums, gt + 1, hi)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Return a tuple `(-score, name)` in the key function: negating `score` orders scores descending while keeping `name` ascending.

- **Time complexity**: $O(n \log n)$
- **Space complexity**: $O(n)$ for the sorted output

```python
def sort_students(records: list[tuple[str, int]]) -> list[tuple[str, int]]:
    return sorted(records, key=lambda r: (-r[1], r[0]))
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

During the merge of sorted halves `left` and `right`, whenever `right[j] < left[i]`, every remaining element `left[i:]` is strictly greater than `right[j]`, adding `len(left) - i` inversions at once.

- **Time complexity**: $O(n \log n)$
- **Space complexity**: $O(n)$

```python
def count_inversions(nums: list[int]) -> int:
    def sort_count(arr: list[int]) -> tuple[list[int], int]:
        if len(arr) <= 1:
            return arr, 0
        mid = len(arr) // 2
        left, inv_l = sort_count(arr[:mid])
        right, inv_r = sort_count(arr[mid:])
        merged: list[int] = []
        i = j = 0
        inv = inv_l + inv_r
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i]); i += 1
            else:
                merged.append(right[j]); j += 1
                inv += len(left) - i
        merged.extend(left[i:]); merged.extend(right[j:])
        return merged, inv
    return sort_count(nums)[1]
```

</details>
