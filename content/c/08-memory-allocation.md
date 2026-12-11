---
title: "14. Dynamic Memory"
order: 14
readTime: "11 min"
level: "Intermediate"
---

# Dynamic Memory

What do you do when you don't know at compile time whether the user will load 10 items or 10,000,000 items—and why can forgetting ONE function call slowly starve a long-running server of RAM?

## The Mental Model: Stack (Auto-Cleaned Scratchpad) vs. Heap (Rented Warehouse)

Stack variables live inside a function and vanish automatically when it returns. **Heap memory** (`malloc`, `calloc`, `realloc`) stays alive across functions until **you** explicitly return the keys with `free()`.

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

## Practice

1. Dynamically allocate an array of `n` user-supplied `double`s, compute their average, and `free` the array cleanly.
2. Build a `growable_push` helper using `realloc` that doubles capacity whenever full.
3. Intentionally skip `free()` and compile with `-fsanitize=address` to see LeakSanitizer catch the exact line of allocation.
