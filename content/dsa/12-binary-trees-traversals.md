---
title: "12. Binary Trees & Traversals"
order: 12
readTime: "8 min"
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

## Practice

1. Write `max_depth(root)` both recursively (DFS) and iteratively (BFS).
2. Implement `invert_tree(root)` to mirror every left and right child in $O(n)$ time.
3. Build `right_side_view(root)` using level-order BFS to return the last node visible at each depth.
