---
title: "07. Queues, Deques & Circular Buffers"
order: 7
readTime: "5 min"
level: "Beginner"
---

# Queues, Deques & Circular Buffers

Why does `my_list.pop(0)` silently wreck performance on large lists, and how does a double-ended queue unlock $O(n)$ Sliding Window Maximum?

## The Mental Model: A Ticket Line vs. a Two-Door Train Car

A **queue** obeys **FIFO** (First-In, First-Out): people join at the back (`enqueue`) and leave from the front (`dequeue`). Using a Python `list` for this is a trap because `pop(0)` shifts every remaining element left in $O(n)$ time.

A **deque** (double-ended queue, `collections.deque` in Python) is like a train car with doors at both ends—pushing and popping at **both** front and back take $O(1)$ time. A **circular buffer** (ring buffer) achieves the same $O(1)$ FIFO behavior inside a fixed-size array by wrapping indices modulo capacity.

## Building a Circular Queue (Ring Buffer)

```python
class CircularQueue:
    def __init__(self, capacity: int):
        self.buf = [0] * capacity
        self.cap = capacity
        self.head = 0
        self.size = 0

    def enqueue(self, val: int) -> bool:
        if self.size == self.cap:
            return False  # queue is full
        tail = (self.head + self.size) % self.cap
        self.buf[tail] = val
        self.size += 1
        return True

    def dequeue(self) -> int | None:
        if self.size == 0:
            return None
        val = self.buf[self.head]
        self.head = (self.head + 1) % self.cap
        self.size -= 1
        return val
```

Notice the modular wrap `(self.head + 1) % self.cap`: when `head` reaches the end of the array, it wraps cleanly back to index `0` without shifting anything.

## Sliding Window Maximum with a Monotonic Deque

Using `collections.deque`, we can maintain a **decreasing deque of indices** inside a sliding window of size `k`. The front (`dq[0]`) is always the maximum of the current window.

```python
from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()  # indices, values strictly decreasing
    ans: list[int] = []

    for i, val in enumerate(nums):
        # 1. Evict index that just slid out of the left edge
        if dq and dq[0] <= i - k:
            dq.popleft()
        # 2. Drop smaller elements from the back; they can never be max again
        while dq and nums[dq[-1]] <= val:
            dq.pop()
        dq.append(i)
        # 3. Record window maximum once the first k elements are processed
        if i >= k - 1:
            ans.append(nums[dq[0]])
    return ans
```

| Structure | Front Push/Pop | Back Push/Pop | Extra Memory |
| :--- | :--- | :--- | :--- |
| Python `list` | $O(n)$ | $O(1)$ amortized | Dynamic |
| `collections.deque` | $O(1)$ | $O(1)$ | Dynamic blocks |
| Circular Buffer | $O(1)$ | $O(1)$ | Fixed $O(\text{cap})$ |

## Watch Out: Calling `list.pop(0)` in BFS or Queues

In Breadth-First Search (BFS) or task schedulers with $10^5$ items, `queue.pop(0)` on a standard list causes $O(n^2)$ runtime and timeouts. Always import `from collections import deque` and call `dq.popleft()`.

## Key Takeaways

- **Never use `list.pop(0)` for FIFO queues**: shifting elements costs $O(n)$ per dequeue and turns BFS into $O(n^2)$; use `collections.deque` for $O(1)$ ends.
- **Circular buffers give $O(1)$ FIFO in fixed memory**: modular arithmetic `(head + size) % cap` wraps tail writes cleanly without reallocating.
- **Monotonic deques unlock $O(n)$ Sliding Window Maximum**: evict expired indices from the front and strictly smaller values from the back.
- **Keep deque invariants explicit**: store indices (not values) so you can test `dq[0] <= i - k` in $O(1)$.

## Related Chapters

- [Stacks & Monotonic Stacks](/book/dsa/06-stacks-monotonic) — one-ended LIFO monotonic ordering.
- [Sliding Window Technique](/book/dsa/03-sliding-window) — general fixed and dynamic subarray windows.
- [Graphs: Representations & BFS/DFS](/book/dsa/16-graphs-bfs-dfs) — why BFS relies on `deque.popleft()`.

## Practice

1. Implement a `RecentCounter` class using `deque` that counts how many `ping(t)` calls happened in the inclusive window `[t - 3000, t]`.
2. Add `front()`, `rear()`, and `is_full()` methods to `CircularQueue` without changing its $O(1)$ complexity.
3. Explain why each element in `max_sliding_window` is pushed and popped at most once, proving the overall $O(n)$ time complexity.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Append each timestamp `t` to a `deque`, then `popleft()` all timestamps strictly smaller than `t - 3000`. Since `t` is strictly increasing, `len(q)` is the exact count in `[t - 3000, t]`.

- **Time complexity**: $O(1)$ amortized per `ping`
- **Space complexity**: $O(W)$ where $W \le 3001$ is the max pings in a 3000ms window

```python
from collections import deque

class RecentCounter:
    def __init__(self) -> None:
        self.q: deque[int] = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Compute the rear index via `(self.head + self.size - 1) % self.cap` whenever `self.size > 0`.

- **Time complexity**: $O(1)$ per method
- **Space complexity**: $O(\text{cap})$ fixed buffer

```python
    def is_full(self) -> bool:
        return self.size == self.cap

    def front(self) -> int | None:
        return None if self.size == 0 else self.buf[self.head]

    def rear(self) -> int | None:
        if self.size == 0:
            return None
        return self.buf[(self.head + self.size - 1) % self.cap]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In `max_sliding_window`, the outer `for` loop executes `dq.append(i)` exactly $n$ times—once per index `i`. Every index in `dq` can only be removed once, either via `dq.popleft()` (expired) or `dq.pop()` (dominated by a larger element). Therefore total pushes are $n$ and total pops are at most $n$, giving at most $2n$ deque operations $\implies O(n)$ time and $O(k)$ space.

</details>
