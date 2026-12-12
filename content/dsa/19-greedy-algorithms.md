---
title: "19. Greedy Algorithms"
order: 19
readTime: "5 min"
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

## Key Takeaways

- **Greedy commits without backtracking**: only use it when an exchange argument proves the local choice never locks out an optimal solution.
- **Sort intervals by the right endpoint**: for maximum non-overlapping intervals, sort by `end` ascending; for merging overlaps, sort by `start` ascending.
- **Track reachable frontiers in $O(n)$**: Jump Game reduces DP/BFS down to maintaining a single `farthest` index.
- **Test small counterexamples first**: if non-canonical coin denominations (`[1, 3, 4]`, target `6`) break greedy, switch to Dynamic Programming.

## Related Chapters

- [Sorting Algorithms Deep Dive](/book/dsa/11-sorting-algorithms) — ordering intervals and tasks to enable greedy scans.
- [Heaps & Priority Queues](/book/dsa/14-heaps-priority-queues) — dynamically picking the greedy min/max at each step.
- [Dynamic Programming I: 1D DP](/book/dsa/20-dp-1d-memoization) — what to reach for when greedy fails the exchange argument.

## Practice

1. Solve **Non-Overlapping Intervals**: return the minimum number of intervals to *remove* so the rest don't overlap (hint: `len(intervals) - max_non_overlapping_intervals`).
2. Solve **Jump Game II**: compute the *minimum number of jumps* to reach the last index in $O(n)$ time using `curr_end` and `farthest`.
3. Solve **Gas Station**: find the unique starting station index to complete a circular route in $O(n)$ time and $O(1)$ space.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Maximizing kept non-overlapping intervals is equivalent to minimizing removed intervals. Sort by end time and subtract the maximum kept count from `len(intervals)`.

- **Time complexity**: $O(n \log n)$
- **Space complexity**: $O(1)$ auxiliary (or $O(n)$ depending on Timsort buffer)

```python
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda x: x[1])
    kept = 0
    last_end = float("-inf")
    for start, end in intervals:
        if start >= last_end:
            kept += 1
            last_end = end
    return len(intervals) - kept
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Perform an implicit BFS level scan: `curr_end` marks the boundary of the current jump, while `farthest` tracks the furthest index reachable within the next jump. Whenever `i == curr_end`, take a jump and set `curr_end = farthest`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def jump_game_ii(nums: list[int]) -> int:
    jumps = curr_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == curr_end:
            jumps += 1
            curr_end = farthest
    return jumps
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If `sum(gas) < sum(cost)`, no circuit is possible (`-1`). Otherwise, a unique start exists: whenever running `tank < 0`, none of the stations from `start` through `i` can start a valid trip, so reset `start = i + 1` and `tank = 0`.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        tank += g - c
        if tank < 0:
            start = i + 1
            tank = 0
    return start
```

</details>
