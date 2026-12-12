---
title: "13. Binary Search Trees (BST)"
order: 13
readTime: "5 min"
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

```diagram
{
  "type": "tree",
  "title": "BST Ordering Invariant & Ancestor Bounds (low, high)",
  "caption": "Every node must satisfy low < val < high inherited from all ancestors. Going left updates high=val; going right updates low=val.",
  "nodes": [
    { "id": "n8", "label": "8", "sub": "(-inf, +inf)", "x": 260, "y": 42, "tone": "accent" },
    { "id": "n3", "label": "3", "sub": "(-inf, 8)", "x": 150, "y": 126, "tone": "emerald" },
    { "id": "n10", "label": "10", "sub": "(8, +inf)", "x": 370, "y": 126, "tone": "amber" },
    { "id": "n1", "label": "1", "sub": "(-inf, 3)", "x": 85, "y": 212, "tone": "default" },
    { "id": "n6", "label": "6", "sub": "(3, 8)", "x": 215, "y": 212, "tone": "emerald" },
    { "id": "n14", "label": "14", "sub": "(10, +inf)", "x": 435, "y": 212, "tone": "default" }
  ],
  "edges": [
    { "from": "n8", "to": "n3", "label": "< 8", "directed": true },
    { "from": "n8", "to": "n10", "label": "> 8", "directed": true },
    { "from": "n3", "to": "n1", "label": "< 3", "directed": true },
    { "from": "n3", "to": "n6", "label": "> 3", "directed": true },
    { "from": "n10", "to": "n14", "label": "> 10", "directed": true }
  ]
}
```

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

## Key Takeaways

- **BST invariant is global, not local**: every node in the left subtree must be $< \text{root.val}$ and every node in the right subtree $> \text{root.val}$.
- **Inorder traversal yields sorted keys**: `Left -> Root -> Right` visits BST values in strictly ascending order in $O(n)$ time.
- **Two-child deletion uses the inorder successor**: swap in the smallest node from `root.right`, then delete that duplicate leaf/single-child node.
- **BST LCA stops at the split**: the first node where `p` and `q` diverge (or one equals the node) is their Lowest Common Ancestor in $O(h)$ time and $O(1)$ space.

## Related Chapters

- [Binary Search & Search on Answer](/book/dsa/10-binary-search) — the static array analogue of BST halving.
- [Binary Trees & Traversals](/book/dsa/12-binary-trees-traversals) — foundational DFS/BFS tree traversal mechanics.
- [Heaps & Priority Queues](/book/dsa/14-heaps-priority-queues) — comparing sorted BSTs against partial-order min/max heaps.

## Practice

1. Write `kth_smallest(root, k)` using an iterative inorder traversal that stops early as soon as the `k`-th node is popped.
2. Implement `sorted_array_to_bst(nums)` by recursively picking `mid` as the root to build a height-balanced BST in $O(n)$ time.
3. Convert a BST into a Greater Sum Tree where each node's value becomes the sum of all keys $\ge$ its original key (hint: reverse inorder `Right -> Root -> Left`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Walk left pushing nodes onto `stack`. Each pop visits the next smallest key; decrement `k` and return immediately when `k == 0`.

- **Time complexity**: $O(h + k)$
- **Space complexity**: $O(h)$

```python
def kth_smallest(root: TreeNode | None, k: int) -> int:
    stack: list[TreeNode] = []
    curr = root
    while curr or stack:
        while curr:
            stack.append(curr)
            curr = curr.left
        curr = stack.pop()
        k -= 1
        if k == 0:
            return curr.val
        curr = curr.right
    raise ValueError("k exceeds number of nodes")
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Pick `mid = (lo + hi) // 2` as root so left and right halves stay within 1 node of equal size, guaranteeing height $O(\log n)$.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(\log n)$ recursion stack

```python
def sorted_array_to_bst(nums: list[int]) -> TreeNode | None:
    def build(lo: int, hi: int) -> TreeNode | None:
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi))
    return build(0, len(nums) - 1)
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Traverse `Right -> Root -> Left` while accumulating `running_sum`. Every node visited earlier is strictly greater, so `running_sum += node.val; node.val = running_sum` computes the exact Greater Sum Tree in one pass.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(h)$ recursion stack

```python
def bst_to_gst(root: TreeNode | None) -> TreeNode | None:
    running = 0
    def rev_inorder(node: TreeNode | None) -> None:
        nonlocal running
        if not node:
            return
        rev_inorder(node.right)
        running += node.val
        node.val = running
        rev_inorder(node.left)
    rev_inorder(root)
    return root
```

</details>
