---
title: "02. Arrays & Two Pointers"
order: 2
readTime: "5 min"
level: "Beginner"
---

# Arrays & Two Pointers

How can two variables walking across an array eliminate an entire nested loop and turn a slow $O(n^2)$ scan into an instant $O(n)$ pass?

## The Mental Model: Two Bookmarks Moving Together

An array stores elements in **contiguous memory**, giving $O(1)$ random access by index (`arr[i]`). When scanning pairs or rearranging elements in place, two pointers act like two fingers reading a line of text:
- **Opposite-end pointers** (`left = 0`, `right = n - 1`) start at the edges and squeeze inward—ideal for palindromes, reversal, and sorted pair sums.
- **Same-direction pointers** (`slow`, `fast`) move left-to-right at different speeds—ideal for filtering or deduplicating in place without extra memory.

## Opposite Ends: In-Place Reversal & Sorted Two Sum

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "Converging Two Pointers on Sorted Array (target = 9)",
  "caption": "L=1 (val 2) and R=3 (val 7) sum to 9. When sum < target, advance L; when sum > target, move R left.",
  "items": [
    { "label": "1", "sub": "[0]", "tone": "default" },
    { "label": "2", "sub": "[1]", "tone": "emerald" },
    { "label": "4", "sub": "[2]", "tone": "accent" },
    { "label": "7", "sub": "[3]", "tone": "amber" },
    { "label": "11", "sub": "[4]", "tone": "default" },
    { "label": "15", "sub": "[5]", "tone": "default" }
  ],
  "pointersTop": [
    { "index": 1, "label": "L = 1", "tone": "emerald" },
    { "index": 3, "label": "R = 3", "tone": "amber" }
  ]
}
```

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

## Key Takeaways

- **Opposite-end pointers (`left`, `right`)** solve sorted pair sums, palindromes, and container-area problems in $O(n)$ time and $O(1)$ space.
- **Same-direction pointers (`slow`, `fast`)** filter, deduplicate, or partition arrays in place without allocating a second list.
- **Monotonicity justifies discarding states**: in a sorted array, advancing `left` strictly increases the sum and retreating `right` strictly decreases it.
- **Guard loop invariants carefully**: use `left < right` when two distinct indices are required.

## Related Chapters

- [Big-O & Complexity Analysis](/book/dsa/01-big-o-complexity) — why eliminating nested loops drops $O(n^2)$ to $O(n)$.
- [Sliding Window Technique](/book/dsa/03-sliding-window) — when two same-direction pointers maintain a contiguous subarray state.
- [Python: Data Structures](/book/python/05-data-structures) — how Python lists work under the hood.

## Practice

1. Write `move_zeroes(nums)` to shift all `0`s to the end of the array in place while keeping the relative order of non-zero elements.
2. Given a sorted list and a target, modify `two_sum_sorted` to return **all unique pairs** that sum to `target` without duplicates.
3. Implement `is_palindrome(s)` ignoring non-alphanumeric characters and case in $O(n)$ time and $O(1)$ extra space using opposite-end pointers.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use `slow` as the next write index for non-zero values and `fast` to scan forward. Swapping `nums[slow]` and `nums[fast]` whenever `nums[fast] != 0` pushes zeroes to the tail in one pass.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def move_zeroes(nums: list[int]) -> None:
    slow = 0
    for fast in range(len(nums)):
        if nums[fast] != 0:
            nums[slow], nums[fast] = nums[fast], nums[slow]
            slow += 1
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

When `total == target`, record `[nums[left], nums[right]]`, then advance `left` and retreat `right` past any identical adjacent values so duplicate pairs are skipped.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$ auxiliary space (excluding output list)

```python
def all_unique_two_sum(nums: list[int], target: int) -> list[tuple[int, int]]:
    res: list[tuple[int, int]] = []
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            res.append((nums[left], nums[right]))
            left += 1
            right -= 1
            while left < right and nums[left] == nums[left - 1]:
                left += 1
            while left < right and nums[right] == nums[right + 1]:
                right -= 1
        elif total < target:
            left += 1
        else:
            right -= 1
    return res
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Advance `left` and `right` past non-alphanumeric characters, then compare `.lower()` characters directly in place without creating a filtered string.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True
```

</details>
