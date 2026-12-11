---
title: "13. Binary Search Trees (BST)"
order: 13
readTime: "8 min"
level: "Intermediate"
---

# Binary Search Trees (BST)

Why does checking only `left.val < node.val < right.val` fail to verify a Binary Search Tree—and how does a single pair of bounds fix it forever?

## The Mental Model: A Guessing Game Built Into Branches

A **Binary Search Tree (BST)** enforces one global rule at every node:
- **Every** node in `node.left` (not just its direct child!) must be strictly **smaller** than `node.val`.
- **Every** node in `node.right` must be strictly **larger** than `node.val`.

Because of this invariant, searching for a value acts like binary search: at every step you discard an entire half of the tree in $O(h)$ time ($O(\log n)$ when balanced, $O(n)$ if skewed like a chain). Even better, an **inorder traversal** of any valid BST visits values in **strictly sorted order**.

## Search, Insert & Delete in a BST

```python
class TreeNode:
    def __init__(self, val: int = 0, left: "TreeNode | None" = None, right: "TreeNode | None" = None):
        self.val = val
        self.left = left
        self.right = right

def search_bst(root: TreeNode | None, target: int) -> TreeNode | None:
    while root and root.val != target:
        root = root.left if target < root.val else root.right
    return root

def insert_bst(root: TreeNode | None, val: int) -> TreeNode:
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_bst(root.left, val)
    elif val > root.val:
        root.right = insert_bst(root.right, val)
    return root

def delete_bst(root: TreeNode | None, key: int) -> TreeNode | None:
    if not root:
        return None
    if key < root.val:
        root.left = delete_bst(root.left, key)
    elif key > root.val:
        root.right = delete_bst(root.right, key)
    else:
        if not root.left:
            return root.right
        if not root.right:
            return root.left
        # Two children: replace with inorder successor (smallest in right subtree)
        succ = root.right
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = delete_bst(root.right, succ.val)
    return root
```

## Validating a BST & Lowest Common Ancestor (LCA)

To validate a BST, pass down the valid interval `(low, high)`. Going left tightens the upper bound to `node.val`; going right tightens the lower bound to `node.val`.

```python
def is_valid_bst(root: TreeNode | None) -> bool:
    def valid(node: TreeNode | None, low: float, high: float) -> bool:
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)

    return valid(root, float("-inf"), float("inf"))

def lowest_common_ancestor_bst(root: TreeNode | None, p: int, q: int) -> TreeNode | None:
    curr = root
    while curr:
        if p < curr.val and q < curr.val:
            curr = curr.left
        elif p > curr.val and q > curr.val:
            curr = curr.right
        else:
            return curr  # split point (or curr equals p or q) -> LCA!
    return None
```

| Operation | Balanced BST | Skewed BST |
| :--- | :--- | :--- |
| Search / Insert / Delete | $O(\log n)$ | $O(n)$ |
| Validate BST | $O(n)$ | $O(n)$ |
| LCA in BST | $O(\log n)$ time, $O(1)$ space | $O(n)$ time, $O(1)$ space |

## Watch Out: The Local-Child Validation Trap

Checking only `node.left.val < node.val < node.right.val` wrongly accepts `[5, 1, 6, null, null, 3, 7]`—`3` is less than `6`, so the right child passes locally, yet `3` sits in the right subtree of `5`! Always pass `(low, high)` bounds down from ancestors.

## Practice

1. Write `kth_smallest(root, k)` using an iterative inorder traversal that stops early as soon as the `k`-th node is popped.
2. Implement `sorted_array_to_bst(nums)` by recursively picking `mid` as the root to build a height-balanced BST in $O(n)$ time.
3. Convert a BST into a Greater Sum Tree where each node's value becomes the sum of all keys $\ge$ its original key (hint: reverse inorder `Right -> Root -> Left`).
