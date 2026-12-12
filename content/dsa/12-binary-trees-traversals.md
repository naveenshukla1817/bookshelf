---
title: "12. Binary Trees & Traversals"
order: 12
readTime: "7 min"
level: "Intermediate"
---

# Binary Trees & Traversals

Why can a single recursive function solve tree height, symmetry, and diameter in 8 lines—when loops over the same tree feel impossible?

## The Mental Model: Delegating to Subordinates

A **binary tree** is a hierarchy where every `TreeNode` has at most two children: `left` and `right`. Because every subtree is itself a smaller binary tree, think like a manager: ask your `left` child for its answer, ask your `right` child for its answer, then combine them at the current node.

There are two fundamental ways to walk a tree:
- **DFS (Depth-First Search)**: Dive all the way down a branch before backtracking—comes in **Preorder** (`node, L, R`), **Inorder** (`L, node, R`), and **Postorder** (`L, R, node`).
- **BFS (Breadth-First Search / Level Order)**: Visit all nodes depth-by-depth using a queue.

## DFS Traversals: Recursive & Iterative

```diagram
{
  "type": "tree",
  "title": "Binary Tree Traversals (Pre / In / Post / Level)",
  "caption": "Preorder: [1, 2, 4, 5, 3, 6] | Inorder: [4, 2, 5, 1, 3, 6] | Postorder: [4, 5, 2, 6, 3, 1] | BFS: [[1], [2,3], [4,5,6]].",
  "nodes": [
    { "id": "n1", "label": "1", "sub": "root", "x": 260, "y": 40, "tone": "accent" },
    { "id": "n2", "label": "2", "sub": "left", "x": 150, "y": 118, "tone": "amber" },
    { "id": "n3", "label": "3", "sub": "right", "x": 370, "y": 118, "tone": "emerald" },
    { "id": "n4", "label": "4", "x": 90, "y": 196, "tone": "default" },
    { "id": "n5", "label": "5", "x": 210, "y": 196, "tone": "default" },
    { "id": "n6", "label": "6", "x": 430, "y": 196, "tone": "default" }
  ],
  "edges": [
    { "from": "n1", "to": "n2", "label": "L", "directed": true },
    { "from": "n1", "to": "n3", "label": "R", "directed": true },
    { "from": "n2", "to": "n4", "label": "L", "directed": true },
    { "from": "n2", "to": "n5", "label": "R", "directed": true },
    { "from": "n3", "to": "n6", "label": "R", "directed": true }
  ]
}
```

```python
from collections import deque

class TreeNode:
    def __init__(self, val: int = 0, left: "TreeNode | None" = None, right: "TreeNode | None" = None):
        self.val = val
        self.left = left
        self.right = right

def preorder_recursive(root: TreeNode | None) -> list[int]:
    if not root:
        return []
    return [root.val] + preorder_recursive(root.left) + preorder_recursive(root.right)

def inorder_iterative(root: TreeNode | None) -> list[int]:
    res, stack = [], []
    curr = root
    while curr or stack:
        while curr:                 # go as far left as possible
            stack.append(curr)
            curr = curr.left
        curr = stack.pop()          # visit node
        res.append(curr.val)
        curr = curr.right           # explore right subtree
    return res
```

## Level-Order BFS & Tree Diameter

In BFS, snapshot `level_size = len(q)` at the start of each outer iteration so you process one complete level at a time.

```python
def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    res: list[list[int]] = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res

def diameter_of_binary_tree(root: TreeNode | None) -> int:
    best = 0
    def depth(node: TreeNode | None) -> int:
        nonlocal best
        if not node:
            return 0
        lh, rh = depth(node.left), depth(node.right)
        best = max(best, lh + rh)      # longest path passing through node
        return 1 + max(lh, rh)         # height returned to parent
    depth(root)
    return best
```

| Traversal | Order | Best For | Time / Space |
| :--- | :--- | :--- | :--- |
| Preorder | Root $\to$ Left $\to$ Right | Copying/serializing trees | $O(n)$ / $O(h)$ |
| Inorder | Left $\to$ Root $\to$ Right | Sorted order in BSTs | $O(n)$ / $O(h)$ |
| Postorder | Left $\to$ Right $\to$ Root | Computing heights, deleting nodes | $O(n)$ / $O(h)$ |
| Level Order (BFS) | Row by row | Shortest path to leaf, right-side view | $O(n)$ / $O(w)$ |

*(Here $h$ is tree height—$O(\log n)$ balanced, $O(n)$ skewed—and $w$ is max level width.)*

## Watch Out: Recomputing `depth()` Inside Another Traversal

If you compute `diameter` by calling a separate `height(node.left) + height(node.right)` at every node top-down, you traverse subtrees repeatedly and degrade from $O(n)$ to $O(n^2)$. Always compute height **bottom-up in postorder** while updating `best` in the same pass!

## Key Takeaways

- **Think bottom-up for tree properties**: compute subtree height, count, or validity in postorder so each node is visited only once in $O(n)$ total time.
- **Pick the traversal that fits the job**: Preorder copies/serializes, Inorder sorts BSTs, Postorder aggregates child results, and BFS visits level by level.
- **Snapshot `len(q)` in BFS**: looping `for _ in range(len(q)):` cleanly groups all nodes at the current depth.
- **Space depends on tree shape**: DFS uses $O(h)$ stack space ($O(\log n)$ balanced, $O(n)$ skewed), while BFS uses $O(w)$ max level width.

## Related Chapters

- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — mastering the call-stack intuition behind DFS traversals.
- [Binary Search Trees (BST)](/book/dsa/13-binary-search-trees) — adding the global ordering invariant to binary trees.
- [Graphs: Representations & BFS/DFS](/book/dsa/16-graphs-bfs-dfs) — generalizing tree BFS and DFS to graphs with cycles.

## Practice

1. Write `max_depth(root)` both recursively (DFS) and iteratively (BFS).
2. Implement `invert_tree(root)` to mirror every left and right child in $O(n)$ time.
3. Build `right_side_view(root)` using level-order BFS to return the last node visible at each depth.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Recursively, depth is `1 + max(left_depth, right_depth)`. Iteratively, count how many levels BFS processes before `q` empties.

- **Time complexity**: $O(n)$ for both
- **Space complexity**: $O(h)$ for DFS recursion; $O(w)$ for BFS queue

```python
from collections import deque

def max_depth_dfs(root: TreeNode | None) -> int:
    if not root:
        return 0
    return 1 + max(max_depth_dfs(root.left), max_depth_dfs(root.right))

def max_depth_bfs(root: TreeNode | None) -> int:
    if not root:
        return 0
    q, depth = deque([root]), 0
    while q:
        depth += 1
        for _ in range(len(q)):
            node = q.popleft()
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
    return depth
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Swap `root.left` and `root.right` at every node and recursively invert both subtrees.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(h)$ recursion stack

```python
def invert_tree(root: TreeNode | None) -> TreeNode | None:
    if not root:
        return None
    root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Perform level-order BFS with `level_size = len(q)`. On the final iteration `i == level_size - 1`, append `node.val` to the view.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(w)$ where $w$ is max tree width

```python
def right_side_view(root: TreeNode | None) -> list[int]:
    if not root:
        return []
    res: list[int] = []
    q = deque([root])
    while q:
        level_size = len(q)
        for i in range(level_size):
            node = q.popleft()
            if i == level_size - 1:
                res.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
    return res
```

</details>
