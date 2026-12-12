---
title: "21. Linked Lists, Debugging & Build Tools"
order: 21
readTime: "5 min"
level: "Advanced"
---

# Linked Lists, Debugging & Build Tools

Why does freeing a linked-list node *before* reading `node->next` cause random crashes in production—and how can one compiler flag catch every memory leak and buffer overrun automatically?

## The Mental Model: Dynamic Chains + Automated Safety Nets

Combining `struct`, pointers, and `malloc`/`free` lets you build unbounded data structures like linked lists and trees. Pairing them with **AddressSanitizer** (`-fsanitize=address`) and a **Makefile** gives you industrial-grade reliability.

```diagram
{
  "type": "memory",
  "title": "Singly Linked List: head -> node -> NULL",
  "caption": "head on the stack points to the first heap Node; each Node stores its payload plus a next pointer ending at NULL.",
  "regions": [
    {
      "name": "Stack",
      "cells": [
        { "id": "head", "addr": "0x7ff0", "label": "Node *head", "value": "0x6010", "tone": "accent" }
      ]
    },
    {
      "name": "Heap Node 1",
      "cells": [
        { "id": "n1_val", "addr": "0x6010", "label": "value", "value": "20", "tone": "emerald" },
        { "id": "n1_next", "addr": "0x6018", "label": "next", "value": "0x6030", "tone": "amber" }
      ]
    },
    {
      "name": "Heap Node 2",
      "cells": [
        { "id": "n2_val", "addr": "0x6030", "label": "value", "value": "10", "tone": "emerald" },
        { "id": "n2_next", "addr": "0x6038", "label": "next", "value": "NULL", "tone": "rose" }
      ]
    },
    {
      "name": "End Sentinel",
      "cells": [
        { "id": "null_end", "addr": "0x0000", "label": "NULL", "value": "end", "tone": "rose" }
      ]
    }
  ],
  "pointers": [
    { "from": "head", "to": "n1_val", "label": "head" },
    { "from": "n1_next", "to": "n2_val", "label": "->next" },
    { "from": "n2_next", "to": "null_end", "label": "->next" }
  ]
}
```

## Singly Linked List With Leak-Free Cleanup

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

Node *push_front(Node *head, int value) {
    Node *node = malloc(sizeof(*node));
    if (!node) return head;
    node->value = value;
    node->next = head;
    return node;
}

void print_list(const Node *head) {
    for (const Node *cur = head; cur != NULL; cur = cur->next) {
        printf("%d -> ", cur->value);
    }
    puts("NULL");
}

void free_list(Node *head) {
    while (head) {
        Node *next = head->next;  // MUST save next BEFORE freeing head!
        free(head);
        head = next;
    }
}
```

## Catching Memory Bugs Immediately With Sanitizers

```bash
gcc -Wall -Wextra -Werror -g -fsanitize=address,undefined main.c -o app
./app
```

- `-fsanitize=address`: Catches out-of-bounds array reads, use-after-free, double-free, and memory leaks on exit.
- `-fsanitize=undefined`: Catches null dereferences, signed overflow, and invalid shifts.

## Automating Multi-File Builds With a `Makefile`

```makefile
CC = gcc
CFLAGS = -Wall -Wextra -std=c17 -g

app: main.o list.o
	$(CC) $(CFLAGS) main.o list.o -o app

clean:
	rm -f *.o app
```

## Watch Out: Use-After-Free in Cleanup Loops

Writing `for (Node *p = head; p; p = p->next) free(p);` reads `p->next` **after** `free(p)` already invalidated `p`! Always save `Node *next = p->next` first.

## Key Takeaways

- Singly linked lists allocate each `Node` on the heap and chain them via `struct Node *next` ending at `NULL`.
- Always save `Node *next = head->next;` before calling `free(head)` to avoid a use-after-free read.
- Compiling with `-g -fsanitize=address,undefined` catches out-of-bounds reads, use-after-free, signed overflow, and leaks immediately at runtime.
- A `Makefile` automates multi-file compilation and lets you switch cleanly between debug and release targets.

## Related Chapters

- [Data Structures in C](/book/c/data-structures-part-2)
- [Debugging with `gdb` & `valgrind`](/book/c/debugging-gdb-valgrind)
- [Linked Lists & Pointers (DSA)](/book/dsa/08-linked-lists-pointers)

## Practice

1. Add `int pop_front(Node **head, int *out_val)` and `bool contains(const Node *head, int target)` to the linked list.
2. Intentionally read `arr[5]` on a 5-element heap array and run with `-fsanitize=address` to study the stack trace report, then fix it.
3. Create a `Makefile` with `all`, `debug` (sanitizers on), and `clean` targets.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`pop_front` takes `Node **` so it can re-seat `*head` to the second node before freeing the popped node:

```c
#include <stdbool.h>
#include <stdlib.h>

int pop_front(Node **head, int *out_val) {
    if (!head || !*head) return -1;
    Node *old = *head;
    if (out_val) *out_val = old->value;
    *head = old->next;
    free(old);
    return 0;
}

bool contains(const Node *head, int target) {
    for (const Node *cur = head; cur != NULL; cur = cur->next) {
        if (cur->value == target) return true;
    }
    return false;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

With `-fsanitize=address`, accessing `arr[5]` on `int *arr = malloc(5 * sizeof(int));` halts immediately with `ERROR: AddressSanitizer: heap-buffer-overflow` and reports `READ of size 4 at ... is located 0 bytes to the right of 20-byte region`, printing both the read stack trace and the `malloc` allocation stack trace. Restricting loop bounds to `0..4` eliminates the error.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```makefile
CC     := gcc
CFLAGS := -Wall -Wextra -std=c17 -O2
SRCS   := main.c list.c

all: $(SRCS)
	$(CC) $(CFLAGS) $(SRCS) -o app

debug: $(SRCS)
	$(CC) -Wall -Wextra -std=c17 -g -O0 -fsanitize=address,undefined $(SRCS) -o app_debug

clean:
	rm -f app app_debug *.o
```

</details>
