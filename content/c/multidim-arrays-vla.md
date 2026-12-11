---
title: "10. Multi-Dimensional Arrays & VLAs"
order: 10
readTime: "10 min"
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

## Practice

1. Write a function to compute the transpose of a `3x4` matrix into a `4x3` matrix.
2. Print the memory addresses (`(void *)&m[r][c]`) of a `2x3` array to verify row-major order directly.
3. Implement matrix addition using a flat 1D array `int *m` indexed via `r * cols + c`.
