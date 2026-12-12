---
title: "07. Pointers, Arrays & new/delete"
order: 7
readTime: "4 min"
level: "Beginner"
---

# Pointers, Arrays & new/delete

Why does allocating an array on the stack with `int buf[10'000'000]` crash immediately with a stack overflow—while allocating it on the heap works, yet risks leaking memory if you forget `delete[]`?

## The Mental Model: Street Addresses vs. The Objects Living There

A **pointer** (`T*`) is simply a variable that holds a memory address. Unlike a reference (`T&`), a pointer can be reassigned to a different address, or hold `nullptr` to mean "pointing to nothing right now."

| Feature | Reference (`T&`) | Raw Pointer (`T*`) |
| :--- | :--- | :--- |
| Can be null? | No | Yes (`nullptr`) |
| Can be reseated? | No | Yes (`ptr = &other;`) |
| Syntax to read value | `ref` | `*ptr` (dereference) |

```cpp
#include <iostream>

int main() {
    int score = 42;
    int *ptr = &score;   // `&` gets the address of `score`

    *ptr = 99;           // `*` writes through the address -> score is now 99
    ptr = nullptr;       // safe "empty" pointer (never use uninitialized pointers!)

    if (ptr != nullptr) {
        std::cout << *ptr << "\n";
    }
}
```

## Stack vs. Heap & `new` / `delete`

- **Stack**: tiny (often 1–8 MB), super fast, automatically freed when `{ }` ends.
- **Heap (Free Store)**: gigabytes of memory, controlled manually with `new` / `delete` (or safely wrapped by `std::vector` and smart pointers in modern C++).

```cpp
int *single = new int(25);        // allocate 1 int on the heap
int *arr    = new int[5]{1, 2};   // allocate array of 5 ints (rest zero-initialized)

delete single;    // match `new` with `delete`
delete[] arr;     // match `new[]` with `delete[]`!
single = nullptr;
arr = nullptr;
```

```diagram
{
  "type": "memory",
  "title": "Stack Object vs Raw new Heap Memory",
  "caption": "Stack variables like `x` and pointer variables `p`/`arr` auto-free at scope exit, while heap blocks created with `new` and `new[]` live until matching `delete` or `delete[]`.",
  "regions": [
    {
      "name": "Stack (Auto Free)",
      "cells": [
        { "id": "s1", "addr": "0x7ff0", "label": "int x", "value": "42", "tone": "emerald" },
        { "id": "s2", "addr": "0x7ff4", "label": "int *p", "value": "0x1040", "tone": "amber" },
        { "id": "s3", "addr": "0x7ffc", "label": "int *arr", "value": "0x2080", "tone": "accent" }
      ]
    },
    {
      "name": "Heap (Manual delete)",
      "cells": [
        { "id": "h1", "addr": "0x1040", "label": "new int", "value": "25", "tone": "amber" },
        { "id": "h2", "addr": "0x2080", "label": "new int[5]", "value": "{1, 2, 0..}", "tone": "accent" }
      ]
    }
  ],
  "pointers": [
    { "from": "s2", "to": "h1", "label": "delete p" },
    { "from": "s3", "to": "h2", "label": "delete[] arr" }
  ]
}
```

## C-Style Arrays Decay to Pointers

When you pass `int nums[5]` into a function `void print(int *p, std::size_t n)`, the array **decays** into a pointer to its first element (`&nums[0]`), losing its size! That's why modern C++ prefers `std::array<int, 5>` (fixed size) and `std::vector<int>` (dynamic size) over raw C-arrays.

## Watch Out: Dangling Pointers, Leaks, and Mismatched `delete[]`

1. **Dangling pointer**: returning `&local_var` from a function leaves a pointer to destroyed stack memory—instant Undefined Behavior!
2. **Mismatched `delete`**: calling `delete arr;` instead of `delete[] arr;` corrupts heap metadata.
3. **Use-after-free**: always set raw pointers to `nullptr` after `delete`, or better yet, graduate to `std::unique_ptr` and `std::vector` (Chapter 17).

## Key Takeaways

- Pointers (`T*`) store memory addresses, can be `nullptr`, and can be reseated, unlike references (`T&`).
- Stack memory is fast and automatically freed at scope exit, while heap allocations (`new` / `new[]`) persist until manually freed with matching `delete` / `delete[]`.
- C-style arrays decay to raw pointers when passed to functions, losing length info—prefer `std::array` or `std::vector`.
- In production modern C++, wrap heap ownership inside `std::unique_ptr` or STL containers instead of raw `new` / `delete`.

## Related Chapters

- [17. Smart Pointers & RAII](/book/cpp/09-smart-pointers)
- [C: Pointers & Addresses](/book/c/06-pointers)
- [C: Dynamic Memory Allocation](/book/c/08-memory-allocation)

## Practice

1. Write a `swap_ptrs(int *a, int *b)` function that swaps two integers only if neither pointer is `nullptr`.
2. Dynamically allocate an `int[n]` array with `new[]`, fill it with squares `i * i`, print them, and free with `delete[]`.
3. Explain why `int *make_bad() { int x = 5; return &x; }` produces garbage or crashes when dereferenced.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
void swap_ptrs(int *a, int *b) {
    if (a == nullptr || b == nullptr) return;
    int tmp = *a;
    *a = *b;
    *b = tmp;
}
```

Checking `nullptr` first prevents dereferencing an invalid address.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>

int main() {
    int n = 5;
    int *arr = new int[n];
    for (int i = 0; i < n; ++i) arr[i] = i * i;
    for (int i = 0; i < n; ++i) std::cout << arr[i] << " ";
    std::cout << "\n";
    delete[] arr;
    arr = nullptr;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`x` is a local stack variable whose lifetime ends the moment `make_bad()` returns. The returned pointer points into reclaimed stack memory (a dangling pointer), so dereferencing it is **Undefined Behavior**.

</details>
