---
title: "21. Linked Lists, Debugging & Build Tools"
order: 21
readTime: "12 min"
level: "Advanced"
---

# Linked Lists, Debugging & Build Tools

Why does freeing a linked-list node *before* reading `node->next` cause random crashes in production—and how can one compiler flag catch every memory leak and buffer overrun automatically?

## The Mental Model: Dynamic Chains + Automated Safety Nets

Combining `struct`, pointers, and `malloc`/`free` lets you build unbounded data structures like linked lists and trees. Pairing them with **AddressSanitizer** (`-fsanitize=address`) and a **Makefile** gives you industrial-grade reliability.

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

## Practice

1. Add `int pop_front(Node **head, int *out_val)` and `bool contains(const Node *head, int target)` to the linked list.
2. Intentionally read `arr[5]` on a 5-element heap array and run with `-fsanitize=address` to study the stack trace report, then fix it.
3. Create a `Makefile` with `all`, `debug` (sanitizers on), and `clean` targets.
