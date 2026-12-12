---
title: "15. Memory Layout & Memory Bugs"
order: 15
readTime: "6 min"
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

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Process Memory Layout: Text -> Data -> BSS -> Heap -> Stack",
  "caption": "A running C process organizes memory from low-address read-only machine instructions (Text) up through globals (Data/BSS), dynamic Heap, and high-address Stack frames.",
  "items": [
    { "label": "Text (Code)", "sub": "Machine code + literals", "tone": "accent" },
    { "label": "Data Segment", "sub": "Initialized globals", "tone": "emerald" },
    { "label": "BSS Segment", "sub": "Zeroed globals/statics", "tone": "default" },
    { "label": "Heap", "sub": "malloc / free (up)", "tone": "amber" },
    { "label": "Stack", "sub": "Frames (down)", "tone": "rose" }
  ]
}
```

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

## Key Takeaways

- A C process separates memory into Text (code/literals), Data (initialized globals), BSS (zeroed globals/statics), Heap (`malloc`), and Stack (local frames).
- Use `memmove` instead of `memcpy` whenever source and destination ranges can overlap.
- For runtime 2D matrices, a single contiguous allocation `int (*grid)[cols] = malloc(rows * sizeof(*grid))` needs only one `free()` and maximizes cache locality.
- Always set `p = NULL` after `free(p)` to catch use-after-free and prevent double-free crashes.

## Related Chapters

- [Dynamic Memory](/book/c/08-memory-allocation)
- [Debugging with `gdb` & `valgrind`](/book/c/debugging-gdb-valgrind)
- [Disks, Filesystems & Memory Monitoring](/book/linux/14-disks-memory-monitoring)

## Practice

1. Shift the elements of an `int` array right by 1 slot using `memmove` to insert a new value at index `0`.
2. Allocate a `4x5` dynamic 2D matrix using `int **`, fill it with `r * 5 + c`, print it, and free every row before freeing the outer pointer.
3. Print addresses of a global initialized var, an uninitialized static var, a local var, and a `malloc` block to observe their memory segments.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Because destination `a + 1` overlaps source `a`, `memmove` shifts the first `n - 1` elements safely before writing `a[0]`:

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    int a[6] = {10, 20, 30, 40, 50, 0};
    memmove(a + 1, a, 5 * sizeof(int));
    a[0] = 99;
    for (int i = 0; i < 6; i++) printf("%d ", a[i]); // 99 10 20 30 40 50
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Allocate `rows` row pointers first, allocate each row of `cols` ints (handling partial cleanup on failure), then free each `grid[r]` before `free(grid)`.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int rows = 4, cols = 5;
    int **grid = malloc((size_t)rows * sizeof(*grid));
    if (!grid) return 1;

    for (int r = 0; r < rows; r++) {
        grid[r] = malloc((size_t)cols * sizeof(*grid[r]));
        if (!grid[r]) {
            for (int k = 0; k < r; k++) free(grid[k]);
            free(grid);
            return 1;
        }
        for (int c = 0; c < cols; c++) {
            grid[r][c] = r * 5 + c;
            printf("%3d", grid[r][c]);
        }
        putchar('\n');
    }

    for (int r = 0; r < rows; r++) free(grid[r]);
    free(grid);
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Print each address with `(void *)&var` and `%p`: you will observe `g_init` (Data) and `s_uninit` (BSS) grouped in low static addresses, `heap_var` in mid-address Heap, and `local_var` near high-address Stack.

```c
#include <stdio.h>
#include <stdlib.h>

int g_init = 42;
static int s_uninit;

int main(void) {
    int local_var = 1;
    int *heap_var = malloc(sizeof(int));
    printf("Data (global): %p\n", (void *)&g_init);
    printf("BSS  (static): %p\n", (void *)&s_uninit);
    printf("Heap (malloc): %p\n", (void *)heap_var);
    printf("Stack (local): %p\n", (void *)&local_var);
    free(heap_var);
    return 0;
}
```

</details>
