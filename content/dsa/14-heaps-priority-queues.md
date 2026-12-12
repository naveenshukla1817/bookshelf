---
title: "14. Heaps & Priority Queues"
order: 14
readTime: "5 min"
level: "Intermediate"
---

# Heaps & Priority Queues

How can an emergency room—or a server scheduler—always grab the highest-priority item in $O(1)$ and re-balance in $O(\log n)$ without ever sorting the whole list?

## The Mental Model: A Tournament Bracket Inside a Flat Array

A **binary heap** is a complete binary tree stored compactly inside a plain array. For any node at index `i`:
- Left child: `2 * i + 1`
- Right child: `2 * i + 2`
- Parent: `(i - 1) // 2`

In a **min-heap**, every parent is $\le$ its children, guaranteeing `heap[0]` is always the global minimum. Unlike a full sort ($O(n \log n)$), pushing or popping takes **$O(\log n)$**, and turning an existing list into a valid heap (`heapq.heapify`) takes just **$O(n)$**!

## Python's `heapq` & Top-K Frequent Elements

```diagram
{
  "type": "tree",
  "title": "Min-Heap [2, 5, 4, 9, 7, 8] Parent-Child Array Mapping",
  "caption": "Every parent <= its children (heap[0]=2 is global min). For index i, children sit at 2i+1 and 2i+2.",
  "nodes": [
    { "id": "i0", "label": "2", "sub": "idx 0", "x": 260, "y": 42, "tone": "emerald" },
    { "id": "i1", "label": "5", "sub": "idx 1", "x": 150, "y": 124, "tone": "accent" },
    { "id": "i2", "label": "4", "sub": "idx 2", "x": 370, "y": 124, "tone": "accent" },
    { "id": "i3", "label": "9", "sub": "idx 3", "x": 85, "y": 210, "tone": "default" },
    { "id": "i4", "label": "7", "sub": "idx 4", "x": 215, "y": 210, "tone": "default" },
    { "id": "i5", "label": "8", "sub": "idx 5", "x": 315, "y": 210, "tone": "default" }
  ],
  "edges": [
    { "from": "i0", "to": "i1", "label": "2i+1", "directed": true },
    { "from": "i0", "to": "i2", "label": "2i+2", "directed": true },
    { "from": "i1", "to": "i3", "label": "2i+1", "directed": true },
    { "from": "i1", "to": "i4", "label": "2i+2", "directed": true },
    { "from": "i2", "to": "i5", "label": "2i+1", "directed": true }
  ]
}
```

Python's `heapq` module provides a **min-heap** out of the box. To build a **max-heap**, negate numbers on push and negate them back on pop (or store `(-priority, item)`).

```python
import heapq
from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    # Keep a min-heap of size k: O(n log k) beats O(n log n) full sort!
    min_heap: list[tuple[int, int]] = []
    for val, freq in counts.items():
        heapq.heappush(min_heap, (freq, val))
        if len(min_heap) > k:
            heapq.heappop(min_heap)  # evict lowest frequency
    return [val for _, val in min_heap]
```

## Merge K Sorted Lists

Instead of merging lists one by one in $O(kN)$, put the head of each of the `k` lists into a min-heap. Pop the smallest node, append it to the result, and push its `.next` node—yielding **$O(N \log k)$** time and $O(k)$ heap space.

```python
class ListNode:
    def __init__(self, val: int = 0, next: "ListNode | None" = None):
        self.val = val
        self.next = next

def merge_k_lists(lists: list[ListNode | None]) -> ListNode | None:
    heap: list[tuple[int, int, ListNode]] = []
    for idx, node in enumerate(lists):
        if node:
            # idx breaks ties so Python never compares ListNode objects!
            heapq.heappush(heap, (node.val, idx, node))

    dummy = tail = ListNode(0)
    while heap:
        _, idx, node = heapq.heappop(heap)
        tail.next = node
        tail = tail.next
        if node.next:
            heapq.heappush(heap, (node.next.val, idx, node.next))
    return dummy.next
```

| Operation | Unsorted List | Sorted List | Binary Heap (`heapq`) |
| :--- | :--- | :--- | :--- |
| Peek Min / Max | $O(n)$ | $O(1)$ | $O(1)$ |
| Push | $O(1)$ | $O(n)$ | $O(\log n)$ |
| Pop Min / Max | $O(n)$ | $O(1)$ / $O(n)$ | $O(\log n)$ |
| Build from $n$ items | $O(1)$ | $O(n \log n)$ | $O(n)$ via `heapify` |

## Watch Out: Tuple Comparison Crashes on Custom Objects

When pushing `(priority, obj)` onto `heapq`, if two items tie on `priority`, Python compares `obj1 < obj2`—crashing with `TypeError: '<' not supported between instances of 'ListNode'`! Always insert a unique tie-breaker counter `(priority, tie_id, obj)`. Also remember: to find the **$K$ largest** elements, use a **min-heap** of size $K$ (evicting the smallest), not a max-heap.

## Key Takeaways

- **Heaps maintain partial order in a flat array**: peek the min/max in $O(1)$, push or pop in $O(\log n)$, and build from $n$ items in $O(n)$ via `heapq.heapify`.
- **Use a size-$K$ min-heap for Top-$K$ largest**: evicting the smallest keeps memory at $O(K)$ and runtime at $O(n \log K)$.
- **Negate priorities for max-heaps in Python**: `heapq` is min-only, so push `-val` (or `(-freq, val)`).
- **Always insert a tie-breaker ID before custom objects**: `(priority, idx, node)` prevents `TypeError` when two priorities tie.

## Related Chapters

- [Sorting Algorithms Deep Dive](/book/dsa/11-sorting-algorithms) — why $O(n \log k)$ heap selection beats $O(n \log n)$ full sorting.
- [Shortest Path Algorithms](/book/dsa/17-shortest-paths) — Dijkstra's algorithm powered by a min-heap priority queue.
- [Java: Collections Part 2](/book/java/collections-part-2) — `PriorityQueue` and custom comparators in Java.

## Practice

1. Write `kth_largest(nums, k)` using a size-`k` min-heap and trace it on `[3, 2, 1, 5, 6, 4], k = 2`.
2. Implement `MedianFinder` with two heaps (`max_heap` for lower half, `min_heap` for upper half) supporting `add_num` in $O(\log n)$ and `find_median` in $O(1)$.
3. Given meeting intervals `(start, end)`, use a min-heap of end times to find the minimum number of conference rooms required.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Maintain a min-heap of size at most `k`. Trace on `[3, 2, 1, 5, 6, 4], k = 2`: push `3, 2` -> `[2, 3]`; push `1`, pop `1` -> `[2, 3]`; push `5`, pop `2` -> `[3, 5]`; push `6`, pop `3` -> `[5, 6]`; push `4`, pop `4` -> `[5, 6]`. Return `heap[0] = 5`.

- **Time complexity**: $O(n \log k)$
- **Space complexity**: $O(k)$

```python
import heapq

def kth_largest(nums: list[int], k: int) -> int:
    heap: list[int] = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Store the smaller half in `small` (negated max-heap) and the larger half in `large` (min-heap), keeping `len(small) == len(large)` or `len(small) == len(large) + 1`.

- **Time complexity**: $O(\log n)$ per `add_num`, $O(1)$ per `find_median`
- **Space complexity**: $O(n)$

```python
class MedianFinder:
    def __init__(self) -> None:
        self.small: list[int] = []  # max-heap via negation
        self.large: list[int] = []  # min-heap

    def add_num(self, num: int) -> None:
        heapq.heappush(self.small, -num)
        heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self) -> float:
        if len(self.small) > len(self.large):
            return float(-self.small[0])
        return (-self.small[0] + self.large[0]) / 2.0
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Sort meetings by start time. Keep a min-heap of active room end times: if the earliest-ending room finishes by `start` (`end_heap[0] <= start`), reuse it (`heapreplace`); otherwise allocate a new room.

- **Time complexity**: $O(n \log n)$
- **Space complexity**: $O(n)$

```python
def min_meeting_rooms(intervals: list[list[int]]) -> int:
    if not intervals:
        return 0
    intervals.sort(key=lambda x: x[0])
    ends = [intervals[0][1]]
    for start, end in intervals[1:]:
        if ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
```

</details>
