---
title: "19. Greedy Algorithms"
order: 19
readTime: "8 min"
level: "Advanced"
---

# Greedy Algorithms

When is making the locally best choice right now guaranteed to produce the globally optimal answer—and when does it walk you straight into a trap?

## The Mental Model: Picking the Earliest-Ending Meeting

A **greedy algorithm** builds a solution step by step, committing to whichever option looks best right now without ever backtracking or exploring subtrees.

Why does that work on **Activity Selection**? Suppose you want to attend the maximum number of non-overlapping meetings. Picking the *shortest* meeting or the *earliest-starting* meeting can block two other meetings! Instead, pick the meeting that **finishes earliest**: by the **exchange argument**, swapping any optimal choice for the earliest-finishing meeting frees up at least as much remaining time for future meetings, so you never do worse.

## Interval Scheduling & Merging Intervals

Sorting is the secret weapon of most interval greedy problems—just make sure you sort by the right endpoint!

```python
def max_non_overlapping_intervals(intervals: list[list[int]]) -> int:
    # Sort by END time so the room frees up as early as possible
    intervals.sort(key=lambda x: x[1])
    count = 0
    last_end = float("-inf")

    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count

def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    # Sort by START time so overlapping ranges sit adjacent
    intervals.sort(key=lambda x: x[0])
    merged: list[list[int]] = []

    for start, end in intervals:
        if not merged or start > merged[-1][1]:
            merged.append([start, end])
        else:
            merged[-1][1] = max(merged[-1][1], end)  # extend active interval
    return merged
```

## Jump Game: Tracking the Farthest Reachable Index

In Jump Game (`nums[i]` = max jump length from `i`), you don't need DP or BFS—just track `farthest`, the furthest index reachable so far.

```python
def can_jump(nums: list[int]) -> bool:
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False  # stranded before reaching index i
        farthest = max(farthest, i + jump)
    return True
```

| Problem | Sort Key / State | Time / Space | Why Greedy Works |
| :--- | :--- | :--- | :--- |
| Max Non-Overlapping Intervals | End time ascending | $O(n \log n)$ / $O(1)$ | Earliest finish leaves max room |
| Merge Intervals | Start time ascending | $O(n \log n)$ / $O(n)$ | Adjacent starts capture all overlaps |
| Jump Game | `farthest` reachable | $O(n)$ / $O(1)$ | Every index $\le \text{farthest}$ is reachable |

## Watch Out: Coin Change Fails Greedy!

Greedy works only when the **greedy-choice property** holds. For US coins `[1, 5, 10, 25]`, always taking the largest coin works—but for coins `[1, 3, 4]` and target `6`, greedy picks `4 + 1 + 1` (3 coins) while the true optimum is `3 + 3` (2 coins)! Whenever a single counterexample breaks your greedy rule, switch to **Dynamic Programming**.

## Practice

1. Solve **Non-Overlapping Intervals**: return the minimum number of intervals to *remove* so the rest don't overlap (hint: `len(intervals) - max_non_overlapping_intervals`).
2. Solve **Jump Game II**: compute the *minimum number of jumps* to reach the last index in $O(n)$ time using `curr_end` and `farthest`.
3. Solve **Gas Station**: find the unique starting station index to complete a circular route in $O(n)$ time and $O(1)$ space.
