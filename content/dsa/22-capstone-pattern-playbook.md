---
title: "22. Capstone: DSA Pattern Recognition Playbook"
order: 22
readTime: "6 min"
level: "Advanced"
---

# Capstone: DSA Pattern Recognition Playbook

How can experienced engineers glance at a brand-new problem and name the exact data structure and algorithm in under 30 seconds?

## The Mental Model: Constraints Are Your Compass

Every competitive or interview problem whispers its intended Big-O through **input size constraints** ($n$). On a typical machine (~$10^7$–$10^8$ simple ops/sec):

| Input Size $n$ | Max Safe Time Complexity | Likely Patterns |
| :--- | :--- | :--- |
| $n \le 12$ | $O(n!)$ or $O(2^n)$ | Backtracking (permutations, N-Queens) |
| $n \le 25$ | $O(2^n)$ or $O(n \cdot 2^n)$ | Backtracking (subsets), Bitmask DP |
| $n \le 10^3$ | $O(n^2)$ | 2D DP (LCS, Edit Distance), All-pairs |
| $n \le 10^5$ | $O(n \log n)$ or $O(n)$ | Sorting, Binary Search, Heap, Sliding Window, Prefix Sum, DSU |
| $n \ge 10^9$ | $O(\log n)$ or $O(1)$ | Binary Search on Answer, Math / Bitwise |

## Pattern Clues Cheat Sheet

Match the wording of the problem to your DSA toolkit:
- *"Sorted array"* or *"minimum feasible speed/capacity"* $\to$ **Two Pointers** or **Binary Search on Answer**.
- *"Contiguous subarray / substring"* $\to$ **Sliding Window** (positive/monotonic) or **Prefix Sum + Hashmap** (negatives).
- *"Next greater/smaller element"* $\to$ **Monotonic Stack** (or **Monotonic Deque** for fixed-window max).
- *"Top K / Kth smallest / stream median"* $\to$ **Heap (`heapq`)**.
- *"Shortest path in unweighted graph / grid"* $\to$ **BFS**; *"weighted $\ge 0$"* $\to$ **Dijkstra**.
- *"Dependencies / course order"* $\to$ **Topological Sort**; *"dynamic connected components"* $\to$ **Union-Find**.
- *"Max/min ways, choices with constraints"* $\to$ **Greedy** (verify with counterexamples!) or **DP**.

## End-to-End Worked Capstone: Word Ladder (Shortest Transformation)

**Problem**: Transform `beginWord` to `endWord` changing one letter at a time, where every intermediate word exists in `wordList` ($N \le 5000$, length $L \le 10$). Return the minimum number of words in the chain.

**Diagnosis**:
1. *"Minimum steps"* + *"unweighted transitions"* $\to$ **BFS shortest path**.
2. Checking all $N^2$ pairs takes $O(N^2 \cdot L)$—too slow for $N = 5000$? Actually $25 \times 10^6$ is tight, whereas replacing each position with `'*'` (`"h*t"`) groups neighbors in **$O(N \cdot L^2)$**!

```python
from collections import defaultdict, deque

def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    word_set = set(word_list)
    if end_word not in word_set:
        return 0

    # Pre-bucket words by wildcard pattern e.g. "hot" -> "*ot", "h*t", "ho*"
    patterns: dict[str, list[str]] = defaultdict(list)
    for word in word_set | {begin_word}:
        for i in range(len(word)):
            patterns[word[:i] + "*" + word[i + 1 :]].append(word)

    q = deque([(begin_word, 1)])
    visited = {begin_word}

    while q:
        word, steps = q.popleft()
        if word == end_word:
            return steps
        for i in range(len(word)):
            pat = word[:i] + "*" + word[i + 1 :]
            for nxt in patterns[pat]:
                if nxt not in visited:
                    visited.add(nxt)
                    q.append((nxt, steps + 1))
            patterns[pat].clear()  # prune pattern bucket so it is never re-scanned!
    return 0
```

## Watch Out: Coding Before Stating Your Complexity

Jumping straight into code without checking constraints wastes 20 minutes implementing an $O(n^2)$ solution when $n = 10^5$ requires $O(n \log n)$. Always spend 60 seconds estimating $n$, naming the bottleneck, and testing a tiny edge case (`[]`, 1 element, duplicates, negative numbers) on paper first.

## Key Takeaways

- **Read constraints before coding**: $n \le 20$ points to backtracking/bitmasking, $n \le 10^3$ allows $O(n^2)$ 2D DP, and $n \le 10^5$ requires $O(n \log n)$ or $O(n)$.
- **Problem phrasing maps to data structures**: *"sorted"* $\to$ Two Pointers/Binary Search, *"top K"* $\to$ Heap, *"dependencies"* $\to$ Topological Sort, *"shortest unweighted"* $\to$ BFS.
- **Precompute smartly to avoid quadratic traps**: wildcard buckets (`"h*t"`) in Word Ladder cut graph construction from $O(N^2 \cdot L)$ to $O(N \cdot L^2)$.
- **Dry-run tiny edge cases first**: test empty inputs, single items, duplicates, and negative numbers before typing.

## Related Chapters

- [Big-O & Complexity Analysis](/book/dsa/01-big-o-complexity) — translating constraint limits into safe complexity budgets.
- [Graphs: Representations & BFS/DFS](/book/dsa/16-graphs-bfs-dfs) — the BFS backbone behind Word Ladder.
- [Dynamic Programming II: 2D Grids & Strings](/book/dsa/21-dp-2d-strings) — recognizing multi-dimensional optimization problems.

## Practice

1. Diagnose and solve **Course Schedule with Durations** (or **Parallel Courses**): combine Kahn's Topological Sort with 1D DP (`dist[v] = max(dist[v], dist[u] + time[v])`) to find the minimum time to finish all courses.
2. Given `n <= 10^5` servers and latency-weighted links plus blocked nodes, choose and implement the right shortest-path algorithm from Chapters 16–18.
3. Take any 3 unseen problems, write down their input constraint $n$, target Big-O, and chosen pattern *before* writing a single line of Python, then verify your runtime.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

With $n$ courses and prerequisite edges (a DAG), compute earliest completion times in topological order using Kahn's algorithm. Initialize `finish[i] = time[i]` for `indeg[i] == 0` (or all nodes) and propagate `finish[v] = max(finish[v], finish[u] + time[v])`.

- **Time complexity**: $O(V + E)$
- **Space complexity**: $O(V + E)$

```python
from collections import deque

def minimum_time(n: int, relations: list[list[int]], time: list[int]) -> int:
    adj: list[list[int]] = [[] for _ in range(n)]
    indeg = [0] * n
    for pre, nxt in relations:
        adj[pre - 1].append(nxt - 1)
        indeg[nxt - 1] += 1

    finish = time[:]
    q = deque(i for i in range(n) if indeg[i] == 0)
    while q:
        u = q.popleft()
        for v in adj[u]:
            finish[v] = max(finish[v], finish[u] + time[v])
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return max(finish)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Since $n \le 10^5$ (too large for $O(V \cdot E)$ Bellman-Ford or $O(V^3)$ Floyd-Warshall) and latencies are non-negative, **Dijkstra's Algorithm** with a min-heap is the right choice. Simply skip or avoid pushing any node in `blocked`.

- **Time complexity**: $O((V + E) \log V)$
- **Space complexity**: $O(V + E)$

```python
import heapq

def shortest_unblocked(n: int, edges: list[tuple[int, int, int]], src: int, dst: int, blocked: set[int]) -> int:
    if src in blocked or dst in blocked:
        return -1
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, w in edges:
        if u not in blocked and v not in blocked:
            adj[u].append((v, w))
    dist = [float("inf")] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == dst:
            return int(d)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return -1
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use this 3-step pre-coding checklist on any 3 problems:
1. **Constraints $\to$ Target Big-O**: e.g., `n <= 10^5` forbids $O(n^2)$ nested loops and targets $O(n)$ or $O(n \log n)$.
2. **Keywords $\to$ Pattern**: *"subarray sum with negatives"* $\to$ Prefix Sum + Hashmap ($O(n)$); *"minimum capacity"* $\to$ Binary Search on Answer ($O(n \log R)$); *"next greater"* $\to$ Monotonic Stack ($O(n)$).
3. **Edge-Case Check**: verify `[]`, single-element input, duplicates, and disconnected components before writing code.

</details>
