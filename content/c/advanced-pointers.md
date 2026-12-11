---
title: "12. Advanced Pointers"
order: 12
readTime: "12 min"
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

## Practice

1. Write a generic `swap_any(void *a, void *b, size_t size)` function and test it on both `int` and `double` variables.
2. Implement `bool create_string(char **out, const char *src)` that allocates a heap copy and sets `*out`.
3. Write a function taking `const int * const p` and verify which operations (`*p = 5`, `p++`) the compiler rejects.
