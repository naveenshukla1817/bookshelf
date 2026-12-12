---
title: "12. Advanced Pointers"
order: 12
readTime: "6 min"
level: "Intermediate"
---

# Advanced Pointers

How do you read `const int * const p` without guessing—and how can a function modify *where* a caller's pointer points instead of only modifying the value at that address?

## The Mental Model: Right-to-Left Declarations & Indirection

Every pointer just stores an address—even if that address holds *another* pointer (`int **`). To decode any complex C pointer declaration, **read from the variable name outward (right-to-left)**:
- `const int *p` → `p` is a pointer to a `const int` (data is read-only; `p` can move).
- `int * const p` → `p` is a `const` pointer to an `int` (`p` cannot move; data can change).
- `const int * const p` → neither `p` nor `*p` can change.

## Pointer-to-Pointer (`int **`) & Arrays of Pointers

When you pass `int *ptr` to a function, the function receives a copy of the address. To re-seat `ptr` (for example inside an allocator helper), pass `&ptr` as `int **`:

```diagram
{
  "type": "memory",
  "title": "Double Pointer Indirection (int **pp -> int *p -> int x)",
  "caption": "pp holds &p (0x7fe8). *pp resolves to p (0x7ff4), and **pp resolves to x (99).",
  "regions": [
    {
      "name": "Double Pointer",
      "cells": [
        { "id": "pp", "addr": "0x7fe0", "label": "int **pp", "value": "0x7fe8", "tone": "rose" }
      ]
    },
    {
      "name": "Pointer",
      "cells": [
        { "id": "p", "addr": "0x7fe8", "label": "int *p", "value": "0x7ff4", "tone": "amber" }
      ]
    },
    {
      "name": "Target Value",
      "cells": [
        { "id": "x", "addr": "0x7ff4", "label": "int x", "value": "99", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "pp", "to": "p", "label": "*pp" },
    { "from": "p", "to": "x", "label": "**pp" }
  ]
}
```

```c
#include <stdio.h>
#include <stdlib.h>

int alloc_ints(int **out_ptr, size_t count) {
    int *buf = calloc(count, sizeof(int));
    if (!buf) return -1;
    *out_ptr = buf;   // updates caller's pointer variable!
    return 0;
}

int main(void) {
    int *nums = NULL;
    if (alloc_ints(&nums, 5) == 0) {
        nums[0] = 99;
        free(nums);
    }
    // Array of pointers (just like char *argv[])
    const char *langs[] = {"C", "Rust", "Go"};
    for (int i = 0; i < 3; i++) printf("%s\n", langs[i]);
    return 0;
}
```

## Generic Pointers (`void *`) & `restrict`

A `void *` can hold the address of *any* data type, enabling generic helpers like `memcpy` or `qsort`. You cannot dereference a `void *` directly—cast it back to its real pointer type first.

```c
void swap_bytes(void *a, void *b, size_t size) {
    unsigned char *pa = a, *pb = b;
    for (size_t i = 0; i < size; i++) {
        unsigned char tmp = pa[i];
        pa[i] = pb[i];
        pb[i] = tmp;
    }
}
```

Adding C99's `restrict` qualifier (`void add_vecs(int n, int * restrict out, const int * restrict a)`) promises the compiler that `out` and `a` do **not** overlap in memory, unlocking faster CPU vectorization.

## Watch Out: Pointer Aliasing & `void *` Arithmetic

1. Standard C forbids pointer arithmetic directly on `void *` (like `ptr + 1`, because `void` has no size). Cast to `unsigned char *` for byte-level stepping.
2. Never lie with `restrict`—passing overlapping buffers to `restrict` parameters causes subtle, optimizer-dependent corruption.

## Key Takeaways

- Read complex pointer declarations outward from the identifier (right-to-left) to distinguish `const int *p` from `int * const p`.
- Passing `T **` lets a callee re-seat the caller's `T *` pointer variable (used in allocator helpers and linked-list head updates).
- `void *` enables type-agnostic functions like `qsort` and `memcpy`, but must be cast to `unsigned char *` or a concrete type before arithmetic or dereferencing.
- `restrict` promises non-overlapping buffers to enable vectorization; violating it causes undefined behavior.

## Related Chapters

- [Pointers](/book/c/06-pointers)
- [Dynamic Memory](/book/c/08-memory-allocation)
- [Bitwise Operations & Function Pointers](/book/c/11-bitwise-function-pointers)

## Practice

1. Write a generic `swap_any(void *a, void *b, size_t size)` function and test it on both `int` and `double` variables.
2. Implement `bool create_string(char **out, const char *src)` that allocates a heap copy and sets `*out`.
3. Write a function taking `const int * const p` and verify which operations (`*p = 5`, `p++`) the compiler rejects.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Cast `void *` arguments to `unsigned char *` and swap one byte at a time for `size` bytes:

```c
#include <stdio.h>
#include <stddef.h>

void swap_any(void *a, void *b, size_t size) {
    unsigned char *pa = a;
    unsigned char *pb = b;
    for (size_t i = 0; i < size; i++) {
        unsigned char tmp = pa[i];
        pa[i] = pb[i];
        pb[i] = tmp;
    }
}

int main(void) {
    int x = 3, y = 9;
    double d1 = 1.5, d2 = 4.25;
    swap_any(&x, &y, sizeof(x));
    swap_any(&d1, &d2, sizeof(d1));
    printf("%d %d | %.2f %.2f\n", x, y, d1, d2);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Allocate `strlen(src) + 1` bytes so the `'\0'` fits, return `false` if `malloc` fails or pointers are `NULL`, and write the new address into `*out`.

```c
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

bool create_string(char **out, const char *src) {
    if (!out || !src) return false;
    size_t len = strlen(src) + 1;
    char *copy = malloc(len);
    if (!copy) return false;
    memcpy(copy, src, len);
    *out = copy;
    return true;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

With `const int * const p`:
- `*p = 5;` is **rejected** (compiler error: assignment of read-only location `*p`).
- `p++;` is **rejected** (compiler error: increment of read-only parameter `p`).
Only reading `*p` or reading `p[i]` is permitted.

</details>
