---
title: "01. Big-O & Complexity Analysis"
order: 1
readTime: "4 min"
level: "Beginner"
---

# Big-O & Complexity Analysis

Why can two programs solve the exact same problem on the exact same laptop, yet one finishes in 2 milliseconds while the other freezes for 3 hours?

## The Mental Model: Measuring Growth, Not Stopwatches

Timing code with a stopwatch depends on CPU speed, background apps, and language runtime. Instead, **Big-O notation** measures how the number of operations (time) and extra memory (space) scale as input size $n$ grows toward infinity.

Think of delivering 1,000 files to a friend across town:
- **Emailing a zip file ($O(1)$)**: Takes roughly the same time whether it holds 1 file or 1,000 files.
- **Hand-delivering one by one ($O(n)$)**: Double the files, double the trips.
- **Checking every pair of files ($O(n^2)$)**: 10x the files means 100x the work.

## Common Complexity Classes

```diagram
{
  "type": "flow",
  "title": "Constraint-to-Complexity Pattern Selector",
  "caption": "Match the input constraint n to the slowest Big-O that stays safely under ~10^7 operations.",
  "nodes": [
    { "label": "n <= 20", "sub": "O(2^n) Backtrack", "tone": "rose" },
    { "label": "n <= 1,000", "sub": "O(n^2) Pairs / 2D DP", "tone": "amber" },
    { "label": "n <= 10^5", "sub": "O(n log n) Sort / Heap", "tone": "accent" },
    { "label": "n <= 10^6", "sub": "O(n) Window / Map", "tone": "emerald" },
    { "label": "n >= 10^9", "sub": "O(log n) Bin Search", "tone": "emerald" },
    { "label": "Direct Index", "sub": "O(1) Array / Hash", "tone": "accent" }
  ],
  "edges": ["scale up", "optimize", "linear pass", "halve space", "constant"]
}
```

| Big-O | Name | $n = 10^5$ Operations | Classic Example |
| :--- | :--- | :--- | :--- |
| $O(1)$ | Constant | 1 | Array index lookup `arr[i]` |
| $O(\log n)$ | Logarithmic | ~17 | Binary search |
| $O(n)$ | Linear | $10^5$ | Single loop over a list |
| $O(n \log n)$ | Linearithmic | ~1.7 × $10^6$ | Merge sort, Timsort |
| $O(n^2)$ | Quadratic | $10^{10}$ (Times out!) | Nested loops comparing pairs |
| $O(2^n)$ | Exponential | Astronomical | Naive recursive Fibonacci |

```python
# O(n) Time, O(1) Space — constant extra memory
def find_max(nums: list[int]) -> int:
    best = nums[0]          # 1 variable regardless of len(nums)
    for x in nums:          # visits each element once -> O(n)
        if x > best:
            best = x
    return best

# O(n^2) Time, O(1) Space — nested loop checks all pairs
def has_duplicate_pair(nums: list[int]) -> bool:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return True
    return False
```

## Best, Average, Worst Case & Amortized $O(1)$

Algorithms are usually judged by their **worst-case** guarantee so inputs never surprise your server. Searching an unsorted list takes $O(1)$ in the best case (item is first), $O(n)$ on average, and $O(n)$ in the worst case.

Dynamic arrays (`list` in Python, `std::vector` in C++, `Array` in JS) seem magical: `append()` occasionally triggers an $O(n)$ resize when capacity doubles ($1 \to 2 \to 4 \to 8 \dots$). Across $n$ appends, total copy work is $1 + 2 + 4 + \dots + n < 2n$, so the **amortized cost** per append is $O(1)$.

```python
items = []
for i in range(1000):
    items.append(i)  # Occasional O(n) resize, but O(1) amortized!
```

## Watch Out: Hidden $O(n)$ Operations in Python

Calling `x in my_list`, `my_list.pop(0)`, or slicing `arr[1:]` inside a loop quietly turns an $O(n)$ loop into $O(n^2)$ because shifting elements or copying slices takes linear time. Similarly, concatenating strings in a loop (`s += ch`) can degrade; collect into a list and `"".join(parts)` instead.

## Key Takeaways

- **Big-O measures scaling, not wall-clock seconds**: drop constants and lower-order terms to compare how operations and extra memory grow with $n$.
- **Worst-case guarantees matter**: prefer $O(n \log n)$ or $O(n)$ algorithms over $O(n^2)$ whenever $n$ can reach $10^4$ or more.
- **Amortized $O(1)$ beats occasional spikes**: dynamic array appends double capacity so $n$ appends still cost $O(n)$ total work.
- **Watch hidden linear work**: list slicing (`arr[1:]`), `pop(0)`, and `x in list` inside a loop silently multiply complexity by $n$.

## Related Chapters

- [Arrays & Two Pointers](/book/dsa/02-arrays-two-pointers) — turning $O(n^2)$ pair scans into $O(n)$ linear passes.
- [Binary Search & Search on Answer](/book/dsa/10-binary-search) — shrinking search spaces in $O(\log n)$ time.
- [C: Big-O & Algorithmic Thinking](/book/c/algorithms-big-o) — low-level complexity trade-offs in C.

## Practice

1. Determine the time and space complexity of a function that builds and returns a reversed copy of a list of size $n$.
2. Rewrite `has_duplicate_pair` using a Python `set` to reduce time complexity from $O(n^2)$ to $O(n)$—what happens to space complexity?
3. Explain why `arr.insert(0, val)` inside a loop of $n$ iterations runs in $O(n^2)$ total time, whereas `arr.append(val)` runs in $O(n)$ total time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Visiting each element once from the back (or slicing `nums[::-1]`) performs $n$ copies and allocates a new list of length $n$.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(n)$ for the returned copy (unlike in-place two-pointer reversal, which uses $O(1)$ extra space).

```python
def reversed_copy(nums: list[int]) -> list[int]:
    return [nums[i] for i in range(len(nums) - 1, -1, -1)]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Storing visited elements in a `set` lets each membership check (`x in seen`) run in $O(1)$ average time.

- **Time complexity**: $O(n)$ average (down from $O(n^2)$).
- **Space complexity**: $O(n)$ worst case (up from $O(1)$) because all $n$ distinct elements may be stored in `seen`.

```python
def has_duplicate_pair(nums: list[int]) -> bool:
    seen: set[int] = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Python's `list` is a contiguous dynamic array. Inserting at index `0` shifts all existing $k$ elements one slot to the right, costing $0 + 1 + 2 + \dots + (n - 1) = \frac{n(n - 1)}{2} = O(n^2)$ total operations across $n$ iterations. By contrast, `arr.append(val)` writes at the end in $O(1)$ amortized time, giving $O(n)$ total time.

</details>
