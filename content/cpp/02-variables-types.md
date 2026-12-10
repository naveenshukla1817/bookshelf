---
title: "02. Variables, Types & References"
order: 2
readTime: "10 min"
level: "Beginner"
---

# Variables, Types & References

Why does passing a `std::vector<int>` of 1,000,000 items to a C++ function by value quietly copy all 1,000,000 numbers—and how does adding two symbols (`const &`) drop that cost to zero?

## The Mental Model: Value Semantics by Default, References for Aliases

Unlike Java or Python where variables hold object references, C++ variables hold **values directly**. Assigning `b = a` copies `a`! A **reference** (`int &ref = x;`) is a safe, non-null **alias** (another name for `x`)—unlike pointers, references cannot be `nullptr` and cannot be reseated to point elsewhere.

## `auto`, `const`, and Brace Initialization `{}`

```cpp
#include <iostream>
#include <string>

int main() {
    int count{42};          // brace init prevents accidental narrowing (`int x{3.9}` fails to compile!)
    const double pi = 3.14159;
    auto label = std::string{"C++20"};  // compiler deduces std::string

    int &alias = count;     // alias IS `count`
    alias = 100;            // updates `count` to 100!

    std::cout << count << " | " << label << " | " << pi << "\n";
}
```

## Passing Large Objects With `const T&`

```cpp
void print_length(const std::string &text) {  // zero copy + read-only safety!
    std::cout << text.size() << "\n";
}
```

- Small primitives (`int`, `double`, `bool`): pass by value (`int x`).
- Big objects (`std::string`, `std::vector`, structs) when reading only: pass by **`const &`**.
- Output/mutating parameters: pass by `&` (or return a struct/tuple!).

## Watch Out: Dangling References

Never return a reference `const std::string &` to a local variable created inside a function! That local object dies when the function returns, leaving the caller holding a reference to dead stack memory.

## Practice

1. Write `void clamp_in_place(int &value, int low, int high)` using a non-const reference.
2. Write `double average(const std::vector<double> &nums)` using `const &` so zero elements are copied.
3. Try `int x{3.5};` vs `int y = 3.5;` to see how `{}` brace initialization catches narrowing loss at compile time.
