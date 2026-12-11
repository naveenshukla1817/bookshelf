---
title: "13. Templates"
order: 13
readTime: "11 min"
level: "Intermediate"
---

# Templates

How does `std::vector<int>` vs. `std::vector<std::string>` avoid Java-style type erasure and runtime boxing—and why do C++ template definitions almost always live inside `.h` header files instead of `.cpp` files?

## The Mental Model: Compile-Time Code Blueprints

A C++ template is NOT one generic runtime function—it is a **stamping machine**! Every time you call `max_of<int>(...)` and `max_of<double>(...)`, the compiler stamps out specialized native code for each type with zero boxing overhead. Because the compiler must see the template body wherever you instantiate it, templates go in headers.

## Function & Class Templates

```cpp
#include <iostream>
#include <string>

template <typename T>
const T &max_of(const T &a, const T &b) {
    return (a > b) ? a : b;
}

template <typename T, std::size_t N>
class FixedArray {
    T data_[N]{};  // non-type template parameter sets fixed stack size!
public:
    constexpr std::size_t size() const { return N; }
    T &operator[](std::size_t i) { return data_[i]; }
};

int main() {
    std::cout << max_of(10, 25) << "\n";                 // T = int (deduced!)
    std::cout << max_of<double>(3, 4.5) << "\n";         // explicit T = double
    FixedArray<int, 4> arr;
    arr[0] = 99;
}
```

## Variadic Templates & `if constexpr` (C++17)

```cpp
template <typename... Args>
void print_all(const Args &...args) {
    ((std::cout << args << " "), ...);  // C++17 fold expression!
    std::cout << "\n";
}
```

## Watch Out: Template Errors & Splitting `.h` / `.cpp`

Putting a template definition inside `utils.cpp` while only declaring it in `utils.h` causes **"undefined reference"** linker errors! Keep template definitions directly in `.h` headers (and use C++20 `concepts` to make type errors readable).

## Practice

1. Write a function template `clamp_value(T val, T low, T high)` and test it on `int`, `double`, and `std::string`.
2. Build a `Pair<A, B>` class template with `first()` and `second()` const getters.
3. Use a C++17 fold expression to write `sum_all(Args... args)` returning the sum of arbitrary arguments.
