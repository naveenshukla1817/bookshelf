---
title: "17. Shortest Path Algorithms"
order: 17
readTime: "8 min"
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

## Practice

1. Solve **Network Delay Time**: given directed weighted edges `(u, v, time)` and source `k`, return how long it takes for all `n` nodes to receive the signal (or `-1`).
2. Modify `dijkstra` to also reconstruct the actual shortest path from `src` to `dst` using a `parent` array.
3. Solve **Cheapest Flights Within K Stops** using a modified Bellman-Ford that runs `k + 1` iterations (remember to copy `dist` each round so edges don't chain within one stop!).
