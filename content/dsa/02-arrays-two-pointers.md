---
title: "02. Arrays & Two Pointers"
order: 2
readTime: "7 min"
level: "Beginner"
---

# Arrays & Two Pointers

How can two variables walking across an array eliminate an entire nested loop and turn a slow $O(n^2)$ scan into an instant $O(n)$ pass?

## The Mental Model: Two Bookmarks Moving Together

An array stores elements in **contiguous memory**, giving $O(1)$ random access by index (`arr[i]`). When scanning pairs or rearranging elements in place, two pointers act like two fingers reading a line of text:
- **Opposite-end pointers** (`left = 0`, `right = n - 1`) start at the edges and squeeze inward—ideal for palindromes, reversal, and sorted pair sums.
- **Same-direction pointers** (`slow`, `fast`) move left-to-right at different speeds—ideal for filtering or deduplicating in place without extra memory.

## Opposite Ends: In-Place Reversal & Sorted Two Sum

Reversing a list in place swaps the outer elements and steps both pointers inward until they meet, using $O(1)$ extra space.

```python
def reverse_in_place(nums: list[int]) -> None:
    left, right = 0, len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1

def two_sum_sorted(nums: list[int], target: int) -> tuple[int, int] | None:
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return (left, right)
        elif total < target:
            left += 1   # need a larger sum
        else:
            right -= 1  # need a smaller sum
    return None
```

Because `nums` is sorted, moving `left` right strictly increases the sum and moving `right` left strictly decreases it—we safely discard impossible pairs in $O(1)$ per step.

## Same Direction: In-Place Deduplication & Container With Most Water

For a sorted array, `slow` marks the write position of the next unique value while `fast` scouts ahead.

```python
def remove_duplicates(nums: list[int]) -> int:
    if not nums:
        return 0
    slow = 1
    for fast in range(1, len(nums)):
        if nums[fast] != nums[fast - 1]:
            nums[slow] = nums[fast]
            slow += 1
    return slow  # length of unique prefix

def max_area(heights: list[int]) -> int:
    left, right = 0, len(heights) - 1
    best = 0
    while left < right:
        width = right - left
        best = max(best, width * min(heights[left], heights[right]))
        # Always move the shorter wall: keeping it can never yield a taller area
        if heights[left] < heights[right]:
            left += 1
        else:
            right -= 1
    return best
```

| Pattern | Pointer Setup | Time / Space | Typical Problems |
| :--- | :--- | :--- | :--- |
| Opposite Ends | `0` and `n - 1` | $O(n)$ / $O(1)$ | Sorted Two Sum, Valid Palindrome, Container Water |
| Fast / Slow Write | `slow = 0`, `fast = 0` | $O(n)$ / $O(1)$ | Remove Duplicates, Move Zeroes |

## Watch Out: Off-by-One Loop Conditions

Using `while left <= right` instead of `while left < right` in pair-sum problems allows `left` and `right` to point to the **same element**, falsely pairing a number with itself (e.g., `nums[i] + nums[i] == target`). Also remember: opposite-end Two Sum only works when the input is **already sorted**.

## Practice

1. Write `move_zeroes(nums)` to shift all `0`s to the end of the array in place while keeping the relative order of non-zero elements.
2. Given a sorted list and a target, modify `two_sum_sorted` to return **all unique pairs** that sum to `target` without duplicates.
3. Implement `is_palindrome(s)` ignoring non-alphanumeric characters and case in $O(n)$ time and $O(1)$ extra space using opposite-end pointers.
