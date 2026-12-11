---
title: "22. Data Structures in C"
order: 22
readTime: "13 min"
level: "Advanced"
---

# Data Structures in C

When a singly linked list forces you to scan 100,000 nodes just to find one record—how do stacks, queues, trees, and hash tables give you instant $O(1)$ or $O(\log n)$ access in C?

## The Mental Model: Choosing the Shape of Memory

Every data structure trades memory overhead against lookup and update speed. In C, you build them directly out of structs, pointers, and dynamic arrays—with total control over cache locality and ownership.

| Structure | Insert | Lookup | Best For |
| :--- | :--- | :--- | :--- |
| Stack (array/list) | $O(1)$ | Top only | Undo history, call frames, bracket parsing |
| Queue (ring buffer) | $O(1)$ | Front only | Task scheduling, producer/consumer pipelines |
| Doubly Linked List | $O(1)$ at node | $O(n)$ | LRU caches, $O(1)$ removal given node pointer |
| Binary Search Tree | $O(\log n)$ avg | $O(\log n)$ avg | Sorted dynamic data, range queries |
| Hash Table | $O(1)$ avg | $O(1)$ avg | Key-value dictionaries, symbol tables |

## Stack & Ring-Buffer Queue

A circular queue uses `% capacity` so pushing and popping never shifts elements:

```c
#include <stdbool.h>
#define CAP 8

typedef struct {
    int data[CAP];
    int head, tail, count;
} Queue;

bool enqueue(Queue *q, int val) {
    if (q->count == CAP) return false;
    q->data[q->tail] = val;
    q->tail = (q->tail + 1) % CAP;
    q->count++;
    return true;
}
```

## Binary Search Tree (BST) & Hash Table Basics

In a BST, every left child is smaller than its parent and every right child is larger:

```c
typedef struct TreeNode {
    int key;
    struct TreeNode *left, *right;
} TreeNode;

TreeNode *bst_insert(TreeNode *root, int key) {
    if (!root) {
        TreeNode *n = calloc(1, sizeof(TreeNode));
        if (n) n->key = key;
        return n;
    }
    if (key < root->key) root->left  = bst_insert(root->left, key);
    else if (key > root->key) root->right = bst_insert(root->right, key);
    return root;
}
```

For a **Hash Table**, hash a string key (`djb2` or `FNV-1a`), index `buckets[hash % TABLE_SIZE]`, and handle collisions with a linked list (**separate chaining**).

## Watch Out: Memory Leaks on Teardown & Unbalanced BSTs

1. Always write a recursive post-order `bst_free(TreeNode *root)` that frees `left`, then `right`, then `root`—freeing `root` first loses its children!
2. Inserting sorted data (`1, 2, 3, 4...`) into a plain BST degenerates it into an $O(n)$ linked list.

## Practice

1. Implement `dequeue(Queue *q, int *out)` for the circular ring buffer above and test wrap-around with 10 operations.
2. Implement `bst_search` and post-order `bst_free`, verifying in-order traversal prints keys sorted.
3. Build a 16-bucket hash table mapping `const char *` names to `int` scores using separate chaining.
