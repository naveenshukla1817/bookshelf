---
title: "13. Templates"
order: 13
readTime: "3 min"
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

## Key Takeaways

- C++ templates generate specialized native code at compile time for each instantiated type, eliminating runtime boxing overhead.
- Keep template definitions in `.h` headers (not `.cpp` files) so every translation unit that instantiates them can see the full body.
- Non-type template parameters like `std::size_t N` bake array dimensions or buffer sizes directly into the type at compile time.
- C++17 fold expressions (`(args + ...)`) let variadic templates process arbitrary argument counts without recursive helper functions.

## Related Chapters

- [06. Functions & Overloading](/book/cpp/04-functions-overloading)
- [15. STL Containers](/book/cpp/08-stl-containers)
- [22. Multithreading & C++20 Features](/book/cpp/12-concurrency-cpp20)

## Practice

1. Write a function template `clamp_value(T val, T low, T high)` and test it on `int`, `double`, and `std::string`.
2. Build a `Pair<A, B>` class template with `first()` and `second()` const getters.
3. Use a C++17 fold expression to write `sum_all(Args... args)` returning the sum of arbitrary arguments.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <string>

template <typename T>
const T &clamp_value(const T &val, const T &low, const T &high) {
    if (val < low) return low;
    if (high < val) return high;
    return val;
}
```

This works for `int`, `double`, and `std::string` because all three support `operator<`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
template <typename A, typename B>
class Pair {
    A first_;
    B second_;
public:
    Pair(A a, B b) : first_(std::move(a)), second_(std::move(b)) {}
    const A &first() const { return first_; }
    const B &second() const { return second_; }
};
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
template <typename... Args>
auto sum_all(Args... args) {
    return (args + ... + 0);  // unary/binary fold handles 0 or more arguments
}
```

Using `+ 0` ensures `sum_all()` with zero arguments compiles and evaluates to `0` instead of failing to compile.

</details>
