---
title: "14. Heaps & Priority Queues"
order: 14
readTime: "8 min"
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

## Practice

1. Write `kth_largest(nums, k)` using a size-`k` min-heap and trace it on `[3, 2, 1, 5, 6, 4], k = 2`.
2. Implement `MedianFinder` with two heaps (`max_heap` for lower half, `min_heap` for upper half) supporting `add_num` in $O(\log n)$ and `find_median` in $O(1)$.
3. Given meeting intervals `(start, end)`, use a min-heap of end times to find the minimum number of conference rooms required.
