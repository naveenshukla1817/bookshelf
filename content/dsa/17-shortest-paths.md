---
title: "17. Shortest Path Algorithms"
order: 17
readTime: "7 min"
level: "Advanced"
---

# Shortest Path Algorithms

Why does standard BFS fail the moment roads have different travel times—and when does even Dijkstra's famous algorithm give the wrong answer?

## The Mental Model: Ripples on a Pond vs. Tolls on a Highway

If every edge has **weight 1** (unweighted), **BFS** expands outward in concentric rings by hop count—so the first time you touch a node, you are guaranteed to have found the shortest path in $O(V + E)$.

When edges carry **weights** (distance, cost, latency), fewer hops might cost more (`A -> C` costs `10`, while `A -> B -> C` costs `2 + 3 = 5`).
- **Dijkstra's Algorithm**: Uses a **min-heap** to always expand the closest unfinalized node next—working for any graph with **non-negative weights** ($\ge 0$).
- **Bellman-Ford**: Relaxes every edge $V - 1$ times—handling **negative weights** and even detecting negative-weight cycles.

## Unweighted BFS & Dijkstra's Algorithm with Min-Heap

```diagram
{
  "type": "graph",
  "title": "Weighted Directed Graph: Why BFS Hop-Count Loses to Dijkstra",
  "caption": "Direct edge A->C costs 10 (1 hop), whereas A->B->C costs 2+3=5 (2 hops). Dijkstra settles A(0), B(2), C(5), D(6).",
  "nodes": [
    { "id": "A", "label": "A", "sub": "dist=0", "x": 80, "y": 120, "tone": "emerald" },
    { "id": "B", "label": "B", "sub": "dist=2", "x": 240, "y": 48, "tone": "accent" },
    { "id": "C", "label": "C", "sub": "dist=5", "x": 420, "y": 120, "tone": "amber" },
    { "id": "D", "label": "D", "sub": "dist=6", "x": 240, "y": 195, "tone": "default" }
  ],
  "edges": [
    { "from": "A", "to": "B", "label": "2", "directed": true, "tone": "amber" },
    { "from": "B", "to": "C", "label": "3", "directed": true, "tone": "amber" },
    { "from": "A", "to": "C", "label": "10", "directed": true },
    { "from": "A", "to": "D", "label": "6", "directed": true },
    { "from": "D", "to": "C", "label": "1", "directed": true }
  ]
}
```

```python
import heapq
from collections import deque

def bfs_shortest_path(adj: dict[int, list[int]], src: int, dst: int) -> int:
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        if u == dst:
            return dist[u]
        for v in adj[u]:
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1

def dijkstra(n: int, adj: dict[int, list[tuple[int, int]]], src: int) -> list[float]:
    dist = [float("inf")] * n
    dist[src] = 0
    pq: list[tuple[float, int]] = [(0, src)]  # (distance, node)

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue  # stale heap entry; a shorter path already settled u
        for v, weight in adj[u]:
            if d + weight < dist[v]:
                dist[v] = d + weight
                heapq.heappush(pq, (dist[v], v))
    return dist
```

Notice `if d > dist[u]: continue`! Because Python's `heapq` doesn't support decreasing a key in place, we push updated `(new_dist, v)` pairs and lazily skip outdated entries when popped.

## Bellman-Ford for Negative Edge Weights

Any simple shortest path has at most $V - 1$ edges. Relaxing all $E$ edges $V - 1$ times propagates optimal paths even with negative edges. If a $V$-th pass still improves any distance, a **negative cycle** exists!

```python
def bellman_ford(n: int, edges: list[tuple[int, int, int]], src: int) -> list[float] | None:
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        updated = False
        for u, v, w in edges:
            if dist[u] != float("inf") and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                updated = True
        if not updated:
            break  # early exit once distances converge

    for u, v, w in edges:
        if dist[u] != float("inf") and dist[u] + w < dist[v]:
            return None  # negative cycle detected
    return dist
```

| Algorithm | Edge Weights | Time Complexity | Negative Cycles |
| :--- | :--- | :--- | :--- |
| BFS | Unweighted (all 1) | $O(V + E)$ | No |
| Dijkstra (Min-Heap) | Non-negative ($\ge 0$) | $O((V + E) \log V)$ | Fails |
| Bellman-Ford | Any (pos & neg) | $O(V \cdot E)$ | Detects them |

## Watch Out: Running Dijkstra on Negative Edges

Dijkstra assumes that adding more edges can never shrink a path's total cost, so once a node is popped it is never revisited. A negative edge downstream breaks that assumption and produces silently wrong answers—use Bellman-Ford (or SPFA) whenever weights can be negative.

## Key Takeaways

- **Choose shortest-path algorithms by edge weights**: BFS for unweighted ($O(V + E)$), Dijkstra for non-negative weights ($O((V + E) \log V)$), Bellman-Ford for negative edges ($O(V \cdot E)$).
- **Skip stale heap entries in Dijkstra**: `if d > dist[u]: continue` safely handles Python `heapq`'s lack of decrease-key.
- **Dijkstra breaks on negative edges**: once a node is popped, Dijkstra never revisits it—negative downstream weights violate that greedy invariant.
- **Bellman-Ford detects negative cycles**: if a $V$-th relaxation pass still improves any distance, a negative cycle is reachable.

## Related Chapters

- [Graphs: Representations & BFS/DFS](/book/dsa/16-graphs-bfs-dfs) — unweighted BFS and graph adjacency representations.
- [Heaps & Priority Queues](/book/dsa/14-heaps-priority-queues) — how `heapq` drives Dijkstra's greedy selection.
- [Topological Sort & Union-Find (DSU)](/book/dsa/18-topological-sort-union-find) — Kruskal's MST and DAG shortest/longest paths.

## Practice

1. Solve **Network Delay Time**: given directed weighted edges `(u, v, time)` and source `k`, return how long it takes for all `n` nodes to receive the signal (or `-1`).
2. Modify `dijkstra` to also reconstruct the actual shortest path from `src` to `dst` using a `parent` array.
3. Solve **Cheapest Flights Within K Stops** using a modified Bellman-Ford that runs `k + 1` iterations (remember to copy `dist` each round so edges don't chain within one stop!).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Build a 1-indexed adjacency list and run Dijkstra from `k`. The network finishes when the slowest node receives the signal (`max(dist[1:])`), or `-1` if any node stays at `inf`.

- **Time complexity**: $O((V + E) \log V)$
- **Space complexity**: $O(V + E)$

```python
import heapq

def network_delay_time(times: list[list[int]], n: int, k: int) -> int:
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))
    dist = [float("inf")] * (n + 1)
    dist[k] = 0
    pq = [(0, k)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    ans = max(dist[1:])
    return -1 if ans == float("inf") else int(ans)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Record `parent[v] = u` whenever `dist[v]` improves, then walk backward from `dst` to `src` and reverse the list.

- **Time complexity**: $O((V + E) \log V)$
- **Space complexity**: $O(V)$ for `dist` and `parent`

```python
def dijkstra_path(n: int, adj: dict[int, list[tuple[int, int]]], src: int, dst: int) -> list[int]:
    dist = [float("inf")] * n
    parent = [-1] * n
    dist[src] = 0
    pq: list[tuple[float, int]] = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == dst:
            break
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                parent[v] = u
                heapq.heappush(pq, (dist[v], v))
    if dist[dst] == float("inf"):
        return []
    path, cur = [], dst
    while cur != -1:
        path.append(cur)
        cur = parent[cur]
    return path[::-1]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Run `k + 1` edge-relaxation rounds (since `k` stops allow `k + 1` flights). Snapshot `prev = dist.copy()` each round so only paths using at most one extra flight per round are considered.

- **Time complexity**: $O(K \cdot E)$
- **Space complexity**: $O(V)$

```python
def find_cheapest_price(n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(k + 1):
        nxt = dist.copy()
        for u, v, price in flights:
            if dist[u] != float("inf") and dist[u] + price < nxt[v]:
                nxt[v] = dist[u] + price
        dist = nxt
    return -1 if dist[dst] == float("inf") else int(dist[dst])
```

</details>
