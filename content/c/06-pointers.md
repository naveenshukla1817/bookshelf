---
title: "11. Pointers"
order: 11
readTime: "13 min"
level: "Intermediate"
---

# Pointers

What if a function needs to change two variables in `main()`, or walk across an array at full hardware speed—what IS a pointer in plain English?

## The Mental Model: A House vs. Its Street Address

A regular variable (`int x = 42;`) is a **house** holding the value `42`. A **pointer** (`int *p = &x;`) is a piece of paper with that house's **street address** written on it!
- `&x`: *"Give me the street address of `x`."*
- `*p`: *"Go to the address inside `p` and read/modify the house there"* (**dereferencing**).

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

## Practice

1. Write `void min_max(const int *arr, size_t len, int *out_min, int *out_max)` that returns two results via pointer parameters.
2. Walk through a string using a `const char *p` pointer (`while (*p != '\0') p++;`) to compute its length without `strlen`.
3. Practice predicting whether `const int *p` vs `int * const p` locks the value or the pointer address.
