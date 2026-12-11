---
title: "07. Pointers, Arrays & new/delete"
order: 7
readTime: "11 min"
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

## C-Style Arrays Decay to Pointers

When you pass `int nums[5]` into a function `void print(int *p, std::size_t n)`, the array **decays** into a pointer to its first element (`&nums[0]`), losing its size! That's why modern C++ prefers `std::array<int, 5>` (fixed size) and `std::vector<int>` (dynamic size) over raw C-arrays.

## Watch Out: Dangling Pointers, Leaks, and Mismatched `delete[]`

1. **Dangling pointer**: returning `&local_var` from a function leaves a pointer to destroyed stack memory—instant Undefined Behavior!
2. **Mismatched `delete`**: calling `delete arr;` instead of `delete[] arr;` corrupts heap metadata.
3. **Use-after-free**: always set raw pointers to `nullptr` after `delete`, or better yet, graduate to `std::unique_ptr` and `std::vector` (Chapter 17).

## Practice

1. Write a `swap_ptrs(int *a, int *b)` function that swaps two integers only if neither pointer is `nullptr`.
2. Dynamically allocate an `int[n]` array with `new[]`, fill it with squares `i * i`, print them, and free with `delete[]`.
3. Explain why `int *make_bad() { int x = 5; return &x; }` produces garbage or crashes when dereferenced.
