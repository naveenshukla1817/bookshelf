---
title: "18. Topological Sort & Union-Find (DSU)"
order: 18
readTime: "8 min"
level: "Advanced"
---

# Topological Sort & Union-Find (DSU)

How can a package manager order 5,000 interdependent libraries—or a network router merge dynamic clusters in nearly $O(1)$ per connection?

## The Mental Model: Prerequisites vs. Merging Friend Groups

Two graph tools appear everywhere in interviews and real systems:
- **Topological Sort (Kahn's Algorithm)**: Orders a **Directed Acyclic Graph (DAG)** so every prerequisite `u` appears before dependent `v`. Start with nodes that have `in_degree == 0` (no remaining prerequisites), process them, and decrement their neighbors' in-degrees.
- **Union-Find / Disjoint Set Union (DSU)**: Tracks connected components under dynamic `union(a, b)` and `find(x)` queries. Using **path compression** and **union by rank**, each operation runs in $O(\alpha(n))$—practically **$O(1)$**!

## Kahn's Topological Sort (BFS In-Degree)

```python
from collections import deque

def topological_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    in_degree = [0] * n
    for pre, course in edges:
        adj[pre].append(course)
        in_degree[course] += 1

    q = deque(i for i in range(n) if in_degree[i] == 0)
    order: list[int] = []

    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            in_degree[v] -= 1
            if in_degree[v] == 0:
                q.append(v)

    return order if len(order) == n else []  # empty if a cycle blocks completion
```

If `len(order) < n`, a cycle prevented some nodes from ever reaching `in_degree == 0`—making Kahn's algorithm an instant cycle detector too!

## Union-Find (DSU) & Kruskal's Minimum Spanning Tree

```python
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # path compression
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # already in the same component!
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True

def kruskal_mst(n: int, edges: list[tuple[int, int, int]]) -> int:
    edges.sort(key=lambda e: e[2])  # sort by weight ascending
    dsu = UnionFind(n)
    total_cost = edges_used = 0
    for u, v, w in edges:
        if dsu.union(u, v):
            total_cost += w
            edges_used += 1
            if edges_used == n - 1:
                break
    return total_cost if edges_used == n - 1 else -1
```

| Algorithm | Input Graph | Purpose | Time Complexity |
| :--- | :--- | :--- | :--- |
| Kahn's Topological Sort | Directed (DAG check) | Dependency ordering | $O(V + E)$ |
| Union-Find (DSU) | Undirected dynamic edges | Connectivity & cycle detection | $O(\alpha(V)) \approx O(1)$ per op |
| Kruskal's MST | Weighted undirected | Min-cost spanning tree | $O(E \log E)$ |

## Watch Out: Comparing `parent[x]` Directly Instead of `find(x)`

Because path compression updates `parent` lazily during `find()`, checking `dsu.parent[a] == dsu.parent[b]` directly can return `False` even when `a` and `b` belong to the same set! Always call `dsu.find(a) == dsu.find(b)`. Also remember: Union-Find cannot detect cycles in **directed** graphs—use 3-color DFS or Kahn's instead.

## Practice

1. Solve **Course Schedule II** using Kahn's algorithm and verify it returns `[]` when a prerequisite cycle exists.
2. Solve **Redundant Connection**: given `n` edges forming a tree plus 1 extra edge, return the edge that creates a cycle using `UnionFind`.
3. Add a `components` counter to `UnionFind` that starts at `n` and decrements on every successful `union`, returning the number of connected components in $O(1)$.
