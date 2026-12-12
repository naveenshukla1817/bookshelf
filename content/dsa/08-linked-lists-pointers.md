---
title: "08. Linked Lists & Fast/Slow Pointers"
order: 8
readTime: "6 min"
level: "Intermediate"
---

# Linked Lists & Fast/Slow Pointers

How can you detect an infinite loop in a linked list—or find its exact middle—without storing a single node in a hash set?

## The Mental Model: A Scavenger Hunt of Clues

Unlike arrays, a **linked list** does not store items side by side in memory. Each `ListNode` holds a `val` and a `next` pointer to the next node—like clues in a scavenger hunt. You lose $O(1)$ random indexing (`head[5]`), but gain **$O(1)$ insertion and deletion** once you have a pointer to the spot, with zero shifting.

Two techniques solve 80% of linked list problems cleanly:
1. **Dummy Head (`dummy = ListNode(0, head)`)**: Eliminates special cases when modifying or removing the very first node.
2. **Fast & Slow Pointers (Tortoise & Hare)**: `slow` moves 1 step while `fast` moves 2 steps.

## In-Place Reversal & Floyd's Cycle Detection

```diagram
{
  "type": "memory",
  "title": "Linked List In-Place prev -> curr -> nxt Reversal Step",
  "caption": "Save nxt = curr.next before flipping curr.next = prev, then advance prev = curr and curr = nxt.",
  "regions": [
    {
      "name": "Before Flip (at Node 2)",
      "cells": [
        { "id": "p1", "addr": "prev", "label": "Node 1", "value": "next -> None", "tone": "emerald" },
        { "id": "c2", "addr": "curr", "label": "Node 2", "value": "next -> 3", "tone": "amber" },
        { "id": "n3", "addr": "nxt", "label": "Node 3", "value": "next -> 4", "tone": "default" }
      ]
    },
    {
      "name": "After Flip & Advance",
      "cells": [
        { "id": "p2", "addr": "prev", "label": "Node 2", "value": "next -> 1", "tone": "emerald" },
        { "id": "c3", "addr": "curr", "label": "Node 3", "value": "next -> 4", "tone": "amber" },
        { "id": "old1", "addr": "tail", "label": "Node 1", "value": "next -> None", "tone": "accent" }
      ]
    }
  ],
  "pointers": [
    { "from": "c2", "to": "p2", "label": "curr.next = prev" },
    { "from": "n3", "to": "c3", "label": "curr = nxt" }
  ]
}
```

```python
class ListNode:
    def __init__(self, val: int = 0, next: "ListNode | None" = None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next     # save next before breaking the link
        curr.next = prev    # flip pointer backward
        prev = curr
        curr = nxt
    return prev

def has_cycle(head: ListNode | None) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True     # fast lapped slow inside a cycle
    return False
```

When `fast` moves 2 steps and `slow` moves 1 step, if there is no cycle, `fast` reaches `None` when `slow` sits right at the **middle** of the list! If there is a cycle, `fast` closes the gap by 1 node per turn and is guaranteed to collide with `slow` in $O(n)$ time and $O(1)$ space.

## Merging Two Sorted Lists with a Dummy Node

```python
def merge_two_lists(l1: ListNode | None, l2: ListNode | None) -> ListNode | None:
    dummy = ListNode(0)
    tail = dummy

    while l1 and l2:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next

    tail.next = l1 or l2  # attach whichever remainder is non-empty
    return dummy.next
```

| Operation | Array (`list`) | Singly Linked List |
| :--- | :--- | :--- |
| Access index $i$ | $O(1)$ | $O(n)$ |
| Insert / Delete at head | $O(n)$ | $O(1)$ |
| Insert / Delete after known node | $O(n)$ | $O(1)$ |
| Cycle detection | — | $O(n)$ time, $O(1)$ space |

## Watch Out: Losing `curr.next` & Dereferencing `None`

In `reverse_list`, overwriting `curr.next = prev` *before* saving `nxt = curr.next` drops the rest of the list forever. And in `has_cycle`, always check `while fast and fast.next:`—if `fast` is `None`, accessing `fast.next.next` immediately crashes with `AttributeError`.

## Key Takeaways

- **Dummy heads simplify edge cases**: attaching `dummy = ListNode(0, head)` handles head deletions and merges with zero special-case code.
- **Fast and slow pointers save $O(n)$ memory**: advancing `slow` by 1 and `fast` by 2 finds midpoints and cycles in $O(1)$ space.
- **Save `nxt = curr.next` before re-linking**: flipping `curr.next = prev` first would orphan the rest of the list.
- **Always guard `fast and fast.next`**: dereferencing `fast.next.next` when `fast` or `fast.next` is `None` causes an `AttributeError`.

## Related Chapters

- [Arrays & Two Pointers](/book/dsa/02-arrays-two-pointers) — comparing contiguous array pointers against node-based pointers.
- [Heaps & Priority Queues](/book/dsa/14-heaps-priority-queues) — merging $k$ sorted linked lists in $O(N \log k)$ time.
- [C: Data Structures & Debugging](/book/c/12-data-structures-debugging) — manual linked-list memory management in C.

## Practice

1. Write `middle_node(head)` using fast/slow pointers to return the middle node (the second middle if the length is even).
2. Implement `remove_nth_from_end(head, n)` in **one pass** using a dummy node and two pointers separated by `n` steps.
3. Extend Floyd's algorithm to `detect_cycle_start(head)`: once `slow is fast`, reset `slow = head` and advance both 1 step at a time until they meet at the cycle entry node.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Move `slow` by 1 and `fast` by 2 while `fast and fast.next`. When `fast` hits the end, `slow` lands directly on the middle (and the second middle for even lengths).

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def middle_node(head: ListNode | None) -> ListNode | None:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Advance `fast` by `n` steps ahead of `slow` starting from `dummy`. Then move both until `fast.next` is `None`, so `slow` stops right before the node to delete.

- **Time complexity**: $O(n)$ (single pass)
- **Space complexity**: $O(1)$

```python
def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If the distance from `head` to cycle entry is $a$, entry to meeting point is $b$, and remaining cycle length is $c$, then $2(a + b) = a + b + k(b + c) \implies a = (k - 1)(b + c) + c$. Moving `slow` from `head` and `fast` from the meeting point 1 step at a time guarantees they collide at the entry node.

- **Time complexity**: $O(n)$
- **Space complexity**: $O(1)$

```python
def detect_cycle_start(head: ListNode | None) -> ListNode | None:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None
```

</details>
