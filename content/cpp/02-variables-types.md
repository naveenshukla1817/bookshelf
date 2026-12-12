---
title: "03. Variables, Types & References"
order: 3
readTime: "3 min"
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

## Key Takeaways

- C++ uses value semantics by default, so assigning or passing large objects by value copies their contents unless you use references (`T&` or `const T&`).
- Pass read-only objects like `std::string` and `std::vector` by `const T&` to avoid copies while preventing accidental mutation.
- Brace initialization (`int x{42};`) rejects narrowing conversions at compile time, catching precision loss before runtime.
- Never return a reference to a local stack variable—the object is destroyed when the function returns, leaving a dangling reference.

## Related Chapters

- [01. Getting Started with C++](/book/cpp/01-start)
- [07. Pointers, Arrays & new/delete](/book/cpp/pointers-arrays-new-delete)
- [18. Modern C++ Features](/book/cpp/10-modern-cpp)

## Practice

1. Write `void clamp_in_place(int &value, int low, int high)` using a non-const reference.
2. Write `double average(const std::vector<double> &nums)` using `const &` so zero elements are copied.
3. Try `int x{3.5};` vs `int y = 3.5;` to see how `{}` brace initialization catches narrowing loss at compile time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
void clamp_in_place(int &value, int low, int high) {
    if (value < low) value = low;
    else if (value > high) value = high;
}
```

Because `value` is a non-const reference (`int &`), modifying it directly updates the caller's variable in place.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <vector>

double average(const std::vector<double> &nums) {
    if (nums.empty()) return 0.0;
    double sum = 0.0;
    for (double x : nums) sum += x;
    return sum / static_cast<double>(nums.size());
}
```

Passing `const std::vector<double> &` avoids copying the vector buffer while guaranteeing `average` cannot alter it.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`int y = 3.5;` compiles (often with only a warning) and silently truncates `3.5` to `3`. In contrast, `int x{3.5};` is a **compile-time error** because `{}` brace initialization forbids narrowing conversions from `double` to `int`.

</details>
