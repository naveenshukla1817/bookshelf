---
title: "09. Recursion & Backtracking"
order: 9
readTime: "8 min"
level: "Intermediate"
---

# Recursion & Backtracking

How do you generate every valid Sudoku board, subset, or permutation without writing a tangled forest of nested `for` loops?

## The Mental Model: Exploring a Maze with Breadcrumbs

**Recursion** breaks a problem into smaller copies of itself until reaching a **base case**. Every recursive call pushes a frame onto the **call stack**, forming an implicit decision tree.

**Backtracking** is depth-first search over that decision tree using a universal three-step rhythm:
1. **Choose** an option (append to current `path`).
2. **Explore** deeper recursively.
3. **Unchoose** (`path.pop()`) to restore the exact state before trying the next branch—like picking up breadcrumbs as you step out of a dead-end corridor.

## Subsets & Permutations: The Backtracking Template

Notice the subtle difference between **subsets** (order doesn't matter, advance `start = i + 1`) and **permutations** (order matters, track a `used` array).

```python
def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        res.append(path.copy())  # copy! path is mutated later
        for i in range(start, len(nums)):
            path.append(nums[i])     # 1. Choose
            backtrack(i + 1)         # 2. Explore
            path.pop()               # 3. Unchoose

    backtrack(0)
    return res

def permute(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    used = [False] * len(nums)
    path: list[int] = []

    def backtrack() -> None:
        if len(path) == len(nums):
            res.append(path.copy())
            return
        for i, val in enumerate(nums):
            if used[i]:
                continue
            used[i] = True
            path.append(val)
            backtrack()
            path.pop()
            used[i] = False

    backtrack()
    return res
```

## Combination Sum with Pruning

When candidates can be reused infinitely to hit `target`, sorting first lets us **prune** branches early the moment `remain < candidates[i]`.

```python
def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    candidates.sort()
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int, remain: int) -> None:
        if remain == 0:
            res.append(path.copy())
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remain:
                break  # pruning: all later candidates are also too large
            path.append(candidates[i])
            backtrack(i, remain - candidates[i])  # i (not i+1) allows reuse
            path.pop()

    backtrack(0, target)
    return res
```

| Problem | Tree Size | Key State | Duplicate Control |
| :--- | :--- | :--- | :--- |
| Subsets | $O(2^n)$ | `start` index | Advance `i + 1` |
| Permutations | $O(n!)$ | `used` boolean array | Skip `used[i]` |
| Combination Sum | Exponential | `start`, `remain` | Reuse `i`, prune if `> remain` |

## Watch Out: Appending `path` Without `.copy()`

If you write `res.append(path)` instead of `res.append(path.copy())` (or `path[:]`), `res` stores references to the **same** list object—by the end of backtracking, every entry in `res` becomes `[]`! Also check Python's default recursion limit (~1,000 frames) for deep trees.

## Practice

1. Write `generate_parentheses(n)` using backtracking by tracking `open_count` and `close_count` (only add `")"` when `close_count < open_count`).
2. Modify `subsets` into `subsets_with_dup(nums)` for arrays with duplicate numbers (hint: sort `nums` and skip `i > start and nums[i] == nums[i - 1]`).
3. Solve `letter_combinations(digits)` to generate all phone-keypad strings for a digit string like `"23"`.
