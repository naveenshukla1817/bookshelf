---
title: "15. Memory Layout & Memory Bugs"
order: 15
readTime: "12 min"
level: "Intermediate"
---

# Memory Layout & Memory Bugs

Where do global variables, local variables, and `malloc` blocks physically live inside a running process—and why does using `memcpy` on overlapping buffers silently scramble your data?

## The Mental Model: The Five Segments of a C Process

```
High Address  [ Stack ]   <- local vars, function frames (grows down)
              [  ...  ]
              [ Heap  ]   <- malloc / calloc / realloc (grows up)
              [  BSS  ]   <- uninitialized globals/statics (zeroed by OS)
              [ Data  ]   <- initialized globals/statics (e.g. int g = 5;)
Low Address   [ Text  ]   <- compiled machine code + read-only literals
```

Understanding where an address lives immediately explains why returning `&local_var` breaks (the stack frame disappears on `return`) while `malloc` pointers survive across function calls.

## `memset`, `memcpy`, and `memmove`

- `memset(ptr, 0, bytes)` fills raw bytes (ideal for zeroing structs/arrays).
- `memcpy(dst, src, bytes)` copies fast, **assuming `dst` and `src` never overlap**.
- `memmove(dst, src, bytes)` handles **overlapping** regions safely (e.g., shifting elements left/right inside the same array).

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char buf[16] = "abcdef";
    // Overlapping shift right by 2 bytes: MUST use memmove, never memcpy!
    memmove(buf + 2, buf, 5);   // shifts "abcd\0" -> "ababcd"
    buf[0] = 'X'; buf[1] = 'Y';
    printf("%s\n", buf);        // "XYabcd"
    return 0;
}
```

## Dynamic 2D Arrays With `malloc`

Two common patterns exist for runtime `rows x cols` grids:
1. **Array of row pointers** (`int **grid`): easy `grid[r][c]` syntax, requires `rows + 1` allocations and freeing every row before `free(grid)`.
2. **Single contiguous block**: `int (*grid)[cols] = malloc(rows * sizeof(*grid));` — one `malloc`, one `free`, and cache-friendly contiguous memory!

```c
int rows = 3, cols = 4;
int (*grid)[cols] = malloc((size_t)rows * sizeof(*grid));
if (grid) {
    grid[2][3] = 42;
    free(grid);
}
```

## Watch Out: Use-After-Free & Double-Free

Calling `free(p)` returns the block to the allocator—it does **not** set `p = NULL`. Reading `*p` afterward is **use-after-free** (silent corruption or security exploit), and calling `free(p)` again is **double-free** (heap crash). Always set `p = NULL;` right after `free(p);`!

## Practice

1. Shift the elements of an `int` array right by 1 slot using `memmove` to insert a new value at index `0`.
2. Allocate a `4x5` dynamic 2D matrix using `int **`, fill it with `r * 5 + c`, print it, and free every row before freeing the outer pointer.
3. Print addresses of a global initialized var, an uninitialized static var, a local var, and a `malloc` block to observe their memory segments.
