---
title: "22. Data Structures in C"
order: 22
readTime: "6 min"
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

```diagram
{
  "type": "tree",
  "title": "Binary Search Tree (BST) Node Links",
  "caption": "Each TreeNode holds a key plus left and right child pointers; every left subtree key is strictly less than parent->key, and every right subtree key is strictly greater.",
  "nodes": [
    { "id": "n50", "label": "50", "sub": "root", "x": 280, "y": 40, "tone": "accent" },
    { "id": "n30", "label": "30", "sub": "< 50", "x": 160, "y": 120, "tone": "emerald" },
    { "id": "n70", "label": "70", "sub": "> 50", "x": 400, "y": 120, "tone": "amber" },
    { "id": "n20", "label": "20", "x": 90, "y": 205, "tone": "default" },
    { "id": "n40", "label": "40", "x": 230, "y": 205, "tone": "default" },
    { "id": "n60", "label": "60", "x": 330, "y": 205, "tone": "default" },
    { "id": "n80", "label": "80", "x": 470, "y": 205, "tone": "default" }
  ],
  "edges": [
    { "from": "n50", "to": "n30", "label": "left", "directed": true, "tone": "accent" },
    { "from": "n50", "to": "n70", "label": "right", "directed": true, "tone": "amber" },
    { "from": "n30", "to": "n20", "label": "L", "directed": true },
    { "from": "n30", "to": "n40", "label": "R", "directed": true },
    { "from": "n70", "to": "n60", "label": "L", "directed": true },
    { "from": "n70", "to": "n80", "label": "R", "directed": true }
  ],
  "badges": [
    { "label": "left < parent < right", "x": 105, "y": 30, "tone": "amber" }
  ]
}
```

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

## Key Takeaways

- Choose data structures by access pattern: $O(1)$ ring-buffer queues/stacks, $O(\log n)$ average BSTs for ordered range lookups, and $O(1)$ average hash tables for key-value lookups.
- Modulo wrap-around `(idx + 1) % CAP` turns a fixed array into a zero-shift circular queue.
- Free recursive structures like BSTs in post-order (`left`, `right`, then `root`) so child pointers remain valid during teardown.
- Unbalanced BSTs degrade to $O(n)$ on sorted inserts; hash tables avoid this with separate chaining and a good hash function.

## Related Chapters

- [Linked Lists, Debugging & Build Tools](/book/c/12-data-structures-debugging)
- [Algorithms & Big-O](/book/c/algorithms-big-o)
- [Binary Trees & Traversals (DSA)](/book/dsa/12-binary-trees-traversals)

## Practice

1. Implement `dequeue(Queue *q, int *out)` for the circular ring buffer above and test wrap-around with 10 operations.
2. Implement `bst_search` and post-order `bst_free`, verifying in-order traversal prints keys sorted.
3. Build a 16-bucket hash table mapping `const char *` names to `int` scores using separate chaining.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check `q->count == 0`, read `q->data[q->head]`, advance `head` modulo `CAP`, and decrement `count`:

```c
bool dequeue(Queue *q, int *out) {
    if (q->count == 0) return false;
    *out = q->data[q->head];
    q->head = (q->head + 1) % CAP;
    q->count--;
    return true;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`bst_search` walks left/right until hitting `NULL` or matching `key`; `bst_free` frees subtrees before the parent node:

```c
#include <stdio.h>
#include <stdlib.h>

const TreeNode *bst_search(const TreeNode *root, int key) {
    while (root) {
        if (key == root->key) return root;
        root = (key < root->key) ? root->left : root->right;
    }
    return NULL;
}

void bst_inorder(const TreeNode *root) {
    if (!root) return;
    bst_inorder(root->left);
    printf("%d ", root->key);
    bst_inorder(root->right);
}

void bst_free(TreeNode *root) {
    if (!root) return;
    bst_free(root->left);
    bst_free(root->right);
    free(root);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use `djb2` modulo `16` to select a bucket and walk its chain to update an existing key or prepend a new `Entry`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define TABLE_SIZE 16

typedef struct Entry {
    char name[32];
    int score;
    struct Entry *next;
} Entry;

unsigned hash_str(const char *s) {
    unsigned h = 5381;
    while (*s) h = ((h << 5) + h) + (unsigned char)*s++;
    return h % TABLE_SIZE;
}

void ht_set(Entry *buckets[], const char *name, int score) {
    unsigned idx = hash_str(name);
    for (Entry *e = buckets[idx]; e; e = e->next) {
        if (strcmp(e->name, name) == 0) { e->score = score; return; }
    }
    Entry *n = malloc(sizeof(*n));
    if (!n) return;
    snprintf(n->name, sizeof(n->name), "%s", name);
    n->score = score;
    n->next = buckets[idx];
    buckets[idx] = n;
}
```

</details>
