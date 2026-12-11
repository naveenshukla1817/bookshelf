---
title: "16. Graphs: Representations & BFS/DFS"
order: 16
readTime: "8 min"
level: "Advanced"
---

# Graphs: Representations & BFS/DFS

Unlike trees, real-world networks have cycles, disconnected islands, and two-way streets—how do you explore every reachable node without looping forever?

## The Mental Model: Cities Connected by Roads

A **graph** consists of vertices ($V$, nodes) and edges ($E$, connections)—which can be **directed** (one-way flights) or **undirected** (friendships), **weighted** or **unweighted**.

Two standard ways to store a graph:
- **Adjacency List (`dict[node, list[neighbor]]`)**: Best for **sparse** graphs ($E \ll V^2$). Uses $O(V + E)$ space and visits only real neighbors.
- **Adjacency Matrix (`V x V` grid)**: Best for **dense** graphs or $O(1)$ edge existence checks (`matrix[u][v]`), at the cost of $O(V^2)$ space.

## Building an Adjacency List, BFS & Counting Islands

Because graphs can contain **cycles**, always maintain a `visited` set—mark nodes visited **when pushing** (for BFS) or **on entry** (for DFS) so the same node isn't queued multiple times.

```python
from collections import defaultdict, deque

def build_graph(n: int, edges: list[tuple[int, int]], directed: bool = False) -> dict[int, list[int]]:
    adj: dict[int, list[int]] = {i: [] for i in range(n)}
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)
    return adj

def bfs(adj: dict[int, list[int]], start: int) -> list[int]:
    visited = {start}
    q = deque([start])
    order: list[int] = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                visited.add(v)  # mark BEFORE pushing to prevent duplicate queuing!
                q.append(v)
    return order

def num_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    islands = 0

    def dfs(r: int, c: int) -> None:
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != "1":
            return
        grid[r][c] = "0"  # sink visited land in place
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                dfs(r, c)
    return islands
```

## Cycle Detection: Undirected vs. Directed Graphs

Detecting a cycle differs critically by graph direction:
- **Undirected**: Seeing a `visited` neighbor that is **not** your immediate `parent` means a cycle exists.
- **Directed**: Seeing a visited node isn't enough (a diamond `A -> B -> D`, `A -> C -> D` is acyclic!). You need **3 states**: `0 = unvisited`, `1 = visiting (on current recursion path)`, `2 = fully explored`. Hitting a state `1` node proves a directed cycle!

```python
def has_directed_cycle(n: int, adj: dict[int, list[int]]) -> bool:
    state = [0] * n  # 0=unvisited, 1=visiting, 2=done

    def dfs(u: int) -> bool:
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return True   # back-edge to active ancestor -> cycle!
            if state[v] == 0 and dfs(v):
                return True
        state[u] = 2
        return False

    return any(state[i] == 0 and dfs(i) for i in range(n))
```

| Representation | Space | Check Edge `(u, v)` | Iterate Neighbors |
| :--- | :--- | :--- | :--- |
| Adjacency List | $O(V + E)$ | $O(\text{deg}(u))$ | $O(\text{deg}(u))$ |
| Adjacency Matrix | $O(V^2)$ | $O(1)$ | $O(V)$ |

## Watch Out: Disconnected Components & BFS Duplicate Queuing

Starting BFS/DFS only from node `0` misses disconnected components—always loop `for node in range(n):` if you need to inspect the whole graph. And in BFS, if you mark `visited.add(v)` when *popping* instead of when *pushing*, diamond graphs push `v` exponentially many times!

## Practice

1. Write `has_undirected_cycle(n, edges)` using DFS with `(node, parent)` tracking.
2. Implement `clone_graph(node)` using a `dict[Node, Node]` map from original nodes to cloned nodes during BFS or DFS.
3. Solve Rotting Oranges using **multi-source BFS**: enqueue all initially rotten oranges at time `0` and count minutes until all fresh oranges rot.
