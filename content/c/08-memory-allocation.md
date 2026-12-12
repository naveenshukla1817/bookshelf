---
title: "14. Dynamic Memory"
order: 14
readTime: "5 min"
level: "Intermediate"
---

# Dynamic Memory

What do you do when you don't know at compile time whether the user will load 10 items or 10,000,000 items—and why can forgetting ONE function call slowly starve a long-running server of RAM?

## The Mental Model: Stack (Auto-Cleaned Scratchpad) vs. Heap (Rented Warehouse)

Stack variables live inside a function and vanish automatically when it returns. **Heap memory** (`malloc`, `calloc`, `realloc`) stays alive across functions until **you** explicitly return the keys with `free()`.

```diagram
{
  "type": "memory",
  "title": "Stack Frame vs Heap calloc() Allocation",
  "caption": "The pointer arr lives on main's stack (0x7ff0) and holds the starting address (0x55a0) of the 4-int heap block.",
  "regions": [
    {
      "name": "Stack (main)",
      "cells": [
        { "id": "n", "addr": "0x7ff8", "label": "size_t n", "value": "4", "tone": "default" },
        { "id": "arr", "addr": "0x7ff0", "label": "int *arr", "value": "0x55a0", "tone": "amber" }
      ]
    },
    {
      "name": "Heap (calloc)",
      "cells": [
        { "id": "h0", "addr": "0x55a0", "label": "arr[0]", "value": "10", "tone": "emerald" },
        { "id": "h1", "addr": "0x55a4", "label": "arr[1]", "value": "20", "tone": "emerald" },
        { "id": "h2", "addr": "0x55a8", "label": "arr[2]", "value": "30", "tone": "emerald" },
        { "id": "h3", "addr": "0x55ac", "label": "arr[3]", "value": "40", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "arr", "to": "h0", "label": "owns block" }
  ]
}
```

| Allocator | Initializes Memory? | Use When |
| :--- | :--- | :--- |
| `malloc(bytes)` | No (garbage bytes!) | You will fill every byte immediately |
| `calloc(count, size)` | **Yes (all zeros)** | Arrays/structs where zero-init is safer |
| `realloc(ptr, new_bytes)` | Preserves old data | Growing/shrinking an existing heap buffer |

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 4;
    int *arr = calloc(n, sizeof(*arr));  // safer than sizeof(int)!
    if (!arr) return 1;                  // ALWAYS check for NULL

    for (size_t i = 0; i < n; i++) arr[i] = (int)(i + 1) * 10;

    // Need room for 8 ints? Use a temporary pointer!
    int *grown = realloc(arr, 8 * sizeof(*arr));
    if (!grown) {
        free(arr);  // old buffer still valid if realloc failed!
        return 1;
    }
    arr = grown;

    free(arr);
    arr = NULL;     // prevents accidental use-after-free
    return 0;
}
```

## Watch Out: The `arr = realloc(arr, ...)` Leak Trap

Never assign directly back into `arr = realloc(arr, ...)`! If `realloc` runs out of memory and returns `NULL`, you just overwrote your only pointer to the old block and **leaked** it. Always store the result in a `temp` pointer first.

## Key Takeaways

- Heap allocations (`malloc`, `calloc`, `realloc`) outlive the function frame that created them and remain valid until `free()` is called.
- Prefer `calloc(n, sizeof(*ptr))` for zero-initialized arrays and always check the returned pointer against `NULL` before use.
- Store `realloc` results in a temporary pointer first so an allocation failure does not overwrite and leak the original block.
- Set `ptr = NULL` immediately after `free(ptr)` to prevent accidental use-after-free or double-free bugs.

## Related Chapters

- [Memory Layout & Memory Bugs](/book/c/memory-layout-bugs)
- [Linked Lists, Debugging & Build Tools](/book/c/12-data-structures-debugging)
- [Smart Pointers in C++](/book/cpp/09-smart-pointers)

## Practice

1. Dynamically allocate an array of `n` user-supplied `double`s, compute their average, and `free` the array cleanly.
2. Build a `growable_push` helper using `realloc` that doubles capacity whenever full.
3. Intentionally skip `free()` and compile with `-fsanitize=address` to see LeakSanitizer catch the exact line of allocation.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check that `n > 0` and `calloc` succeeds, read `n` doubles, compute the average, and release the block with `free(vals); vals = NULL;`.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 0;
    if (scanf("%zu", &n) != 1 || n == 0) return 1;

    double *vals = calloc(n, sizeof(*vals));
    if (!vals) return 1;

    double sum = 0.0;
    for (size_t i = 0; i < n; i++) {
        if (scanf("%lf", &vals[i]) != 1) { free(vals); return 1; }
        sum += vals[i];
    }
    printf("Average: %.2f\n", sum / (double)n);
    free(vals);
    vals = NULL;
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Track `data`, `len`, and `cap` in a struct; when `len == cap`, compute `new_cap = cap ? cap * 2 : 4` and store `realloc` into a temporary pointer before updating `data`.

```c
#include <stdbool.h>
#include <stdlib.h>

typedef struct {
    int *data;
    size_t len;
    size_t cap;
} IntVec;

bool growable_push(IntVec *v, int val) {
    if (v->len == v->cap) {
        size_t new_cap = v->cap ? v->cap * 2 : 4;
        int *tmp = realloc(v->data, new_cap * sizeof(*v->data));
        if (!tmp) return false;
        v->data = tmp;
        v->cap = new_cap;
    }
    v->data[v->len++] = val;
    return true;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Compiling `gcc -g -fsanitize=address leak.c -o leak` and running `./leak` triggers **LeakSanitizer**, which prints `ERROR: LeakSanitizer: detected memory leaks` along with `Direct leak of X byte(s)` and the exact file + line number of the `malloc`/`calloc` call. Restoring `free(ptr);` makes the exit clean.

</details>
