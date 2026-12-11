---
title: "08. Linked Lists & Fast/Slow Pointers"
order: 8
readTime: "8 min"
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

## Practice

1. Write `middle_node(head)` using fast/slow pointers to return the middle node (the second middle if the length is even).
2. Implement `remove_nth_from_end(head, n)` in **one pass** using a dummy node and two pointers separated by `n` steps.
3. Extend Floyd's algorithm to `detect_cycle_start(head)`: once `slow is fast`, reset `slow = head` and advance both 1 step at a time until they meet at the cycle entry node.
