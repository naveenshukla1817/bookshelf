---
title: "11. Pointers"
order: 11
readTime: "4 min"
level: "Intermediate"
---

# Pointers

What if a function needs to change two variables in `main()`, or walk across an array at full hardware speed—what IS a pointer in plain English?

## The Mental Model: A House vs. Its Street Address

A regular variable (`int x = 42;`) is a **house** holding the value `42`. A **pointer** (`int *p = &x;`) is a piece of paper with that house's **street address** written on it!
- `&x`: *"Give me the street address of `x`."*
- `*p`: *"Go to the address inside `p` and read/modify the house there"* (**dereferencing**).

```diagram
{
  "type": "memory",
  "title": "Pointer Indirection: int x = 42; int *p = &x;",
  "caption": "p stores the memory address of x (0x7ff8); dereferencing *p follows that address to read or mutate x.",
  "regions": [
    {
      "name": "Pointer Variable",
      "cells": [
        { "id": "p", "addr": "0x7ff0", "label": "int *p", "value": "0x7ff8", "tone": "amber" }
      ]
    },
    {
      "name": "Target Variable",
      "cells": [
        { "id": "x", "addr": "0x7ff8", "label": "int x", "value": "42", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "p", "to": "x", "label": "points to &x" }
  ]
}
```

```c
#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 10, y = 25;
    swap(&x, &y);  // pass addresses so swap() updates main's variables!
    printf("x = %d, y = %d\n", x, y);  // x = 25, y = 10
    return 0;
}
```

## Pointers & Arrays Are Close Cousins

An array name decays to a pointer to its first element (`arr == &arr[0]`), and adding `1` to `p` advances by `sizeof(*p)` bytes automatically (**pointer arithmetic**):

```c
int nums[] = {10, 20, 30};
int *p = nums;
printf("%d %d %d\n", *p, *(p + 1), p[2]);  // 10 20 30
```

## `const` Correctness & `NULL` Safety

```c
void print_int(const int *p) {  // promises not to modify *p!
    if (p == NULL) return;      // ALWAYS check before dereferencing
    printf("%d\n", *p);
}
```

## Watch Out: Dangling Pointers & Returning Stack Addresses

Never return `&local_var` from a function! Once the function returns, `local_var`'s stack memory is gone—dereferencing that dangling pointer is a classic crash/security bug. Always initialize unused pointers to `NULL`.

## Key Takeaways

- `&x` retrieves the memory address of `x`, while `*p` dereferences a pointer to read or modify the value at that address.
- Passing pointers lets functions mutate caller variables or return multiple outputs without copying large structs.
- Pointer arithmetic scales automatically by `sizeof(*p)`, making `*(p + i)` equivalent to `p[i]`.
- Always initialize pointers (use `NULL` when unassigned), check for `NULL` before dereferencing, and never return `&local_var`.

## Related Chapters

- [Advanced Pointers](/book/c/advanced-pointers)
- [Dynamic Memory](/book/c/08-memory-allocation)
- [Pointers & Arrays in C++](/book/cpp/pointers-arrays-new-delete)

## Practice

1. Write `void min_max(const int *arr, size_t len, int *out_min, int *out_max)` that returns two results via pointer parameters.
2. Walk through a string using a `const char *p` pointer (`while (*p != '\0') p++;`) to compute its length without `strlen`.
3. Practice predicting whether `const int *p` vs `int * const p` locks the value or the pointer address.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Guard against `len == 0` or `NULL` pointers, seed `*out_min` and `*out_max` with `arr[0]`, and update both dereferenced outputs across the loop.

```c
#include <stddef.h>

void min_max(const int *arr, size_t len, int *out_min, int *out_max) {
    if (!arr || len == 0 || !out_min || !out_max) return;
    int mn = arr[0], mx = arr[0];
    for (size_t i = 1; i < len; i++) {
        if (arr[i] < mn) mn = arr[i];
        if (arr[i] > mx) mx = arr[i];
    }
    *out_min = mn;
    *out_max = mx;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Save the starting pointer `start = s`, advance `p` until `*p == '\0'`, and subtract the two pointers (`(size_t)(p - s)`) to get the character count.

```c
size_t my_strlen(const char *s) {
    const char *p = s;
    while (*p != '\0') {
        p++;
    }
    return (size_t)(p - s);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Read declarations from the variable name right-to-left:
- `const int *p`: `p` is a mutable pointer to a `const int`. You **can** reassign `p = &y;`, but you **cannot** modify `*p = 5;`.
- `int * const p`: `p` is a `const` pointer to a mutable `int`. You **can** modify `*p = 5;`, but you **cannot** reassign `p = &y;`.

</details>
