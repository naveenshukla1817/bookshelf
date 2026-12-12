---
title: "10. Multi-Dimensional Arrays & VLAs"
order: 10
readTime: "4 min"
level: "Intermediate"
---

# Multi-Dimensional Arrays & VLAs

How does a 2D grid `int grid[3][4]` actually sit in 1D RAM—and why does C let you omit the *first* dimension in a function parameter `int grid[][4]` but refuse `int grid[][]`?

## The Mental Model: Contiguous Row-Major Memory

RAM has no rows or columns—it is a single flat line of bytes. C stores 2D arrays in **row-major order**: all elements of row `0` come first, immediately followed by row `1`, then row `2`. To compute the address of `grid[r][c]`, the compiler evaluates `base + (r * NUM_COLS + c) * sizeof(int)`. That is why the compiler *must* know the number of columns (`4`) at compile time!

```c
#include <stdio.h>

#define ROWS 2
#define COLS 3

void print_matrix(int rows, const int m[][COLS]) {
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < COLS; c++) {
            printf("%4d", m[r][c]);
        }
        printf("\n");
    }
}

int main(void) {
    int mat[ROWS][COLS] = {
        {1, 2, 3},
        {4, 5, 6}
    };
    print_matrix(ROWS, mat);
    return 0;
}
```

## Passing Flexible Dimensions & VLAs

Since C99, **Variable Length Arrays (VLAs)** allow runtime dimensions on the stack and in function parameters—letting a single function accept matrices of *any* column count:

```c
#include <stdio.h>

void zero_matrix(int rows, int cols, int m[rows][cols]) {
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            m[r][c] = 0;
}
```

## VLA Trade-Offs vs Dynamic Allocation

| Feature | Fixed 2D Array | Stack VLA (`int a[n][m]`) | Heap (`malloc`) |
| :--- | :--- | :--- | :--- |
| Size known at | Compile time | Runtime | Runtime |
| Overflow protection | Predictable stack size | **None** (large `n` crashes!) | Returns `NULL` safely |
| Portability | C89+ everywhere | Optional in C11+ | C89+ everywhere |

Keep VLAs small (or pass VLA parameter syntax to heap-allocated buffers!). For large runtime grids, allocate a flat 1D heap block `malloc(rows * cols * sizeof(int))` and index `m[r * cols + c]`.

## Watch Out: Column-Major Cache Thrashing

Because C lays out rows contiguously, iterating **row by row** (`for r ... for c ... grid[r][c]`) hits sequential CPU cache lines at full speed. Flipping the loops (`for c ... for r ...`) jumps across memory strides every iteration and can be 5–10x slower on large matrices.

## Key Takeaways

- C stores 2D arrays flat in row-major order, mapping `grid[r][c]` to `base + (r * NUM_COLS + c) * sizeof(T)`.
- Function parameters like `int grid[][4]` must specify every dimension except the first unless using C99 VLA syntax (`int rows, int cols, int m[rows][cols]`).
- Keep stack VLAs small because they have no overflow check; for large runtime matrices, allocate a flat 1D heap block and index `r * cols + c`.
- Iterate row-by-row (`for r` outer, `for c` inner) so sequential reads hit CPU cache lines cleanly.

## Related Chapters

- [Arrays & Strings](/book/c/05-arrays-strings)
- [Dynamic Memory](/book/c/08-memory-allocation)
- [Memory Layout & Memory Bugs](/book/c/memory-layout-bugs)

## Practice

1. Write a function to compute the transpose of a `3x4` matrix into a `4x3` matrix.
2. Print the memory addresses (`(void *)&m[r][c]`) of a `2x3` array to verify row-major order directly.
3. Implement matrix addition using a flat 1D array `int *m` indexed via `r * cols + c`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Swap row and column indices when writing into the destination matrix (`dst[c][r] = src[r][c]`):

```c
void transpose_3x4(const int src[3][4], int dst[4][3]) {
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            dst[c][r] = src[r][c];
        }
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Notice each address increases strictly by `sizeof(int)` (`4` bytes) across `m[0][0]..m[0][2]` and then continues immediately at `m[1][0]`:

```c
#include <stdio.h>

int main(void) {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    for (int r = 0; r < 2; r++)
        for (int c = 0; c < 3; c++)
            printf("&m[%d][%d] = %p\n", r, c, (void *)&m[r][c]);
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```c
#include <stddef.h>

void add_matrices(size_t rows, size_t cols, const int *a, const int *b, int *out) {
    for (size_t r = 0; r < rows; r++) {
        for (size_t c = 0; c < cols; c++) {
            size_t idx = r * cols + c;
            out[idx] = a[idx] + b[idx];
        }
    }
}
```

</details>
