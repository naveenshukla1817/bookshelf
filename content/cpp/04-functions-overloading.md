---
title: "06. Functions & Overloading"
order: 6
readTime: "9 min"
level: "Beginner"
---

# Functions & Overloading

How does `print(42)` and `print("hello")` call two completely different C++ functions with the exact same name—and why does `constexpr` let C++ evaluate entire functions **while compiling**?

## The Mental Model: Compile-Time Dispatch & Zero-Cost Functions

C++ resolves **function overloading** at compile time by matching argument types (using name mangling under the hood). Combined with default arguments and `constexpr`, functions stay expressive without runtime overhead.

## Overloading & Default Arguments

```cpp
#include <iostream>
#include <string>

void log_msg(const std::string &msg, int level = 1) {
    std::cout << "[L" << level << "] " << msg << "\n";
}

void log_msg(int code) {
    std::cout << "[CODE] " << code << "\n";
}

// Evaluates at COMPILE TIME when inputs are constants!
constexpr int square(int n) {
    return n * n;
}

int main() {
    log_msg("Server started");      // uses default level = 1
    log_msg("Disk low", 3);
    log_msg(404);
    constexpr int s = square(12);   // 144 baked straight into the binary!
    std::cout << s << "\n";
}
```

## Watch Out: Ambiguous Overloads & Default Argument Traps

Combining overloading + default arguments recklessly (`void f(int a)` and `void f(int a, int b = 0)`) breaks `f(5)` because the compiler cannot tell which overload you meant! Also keep default arguments in the **declaration (`.h`)**, never repeated in the `.cpp` definition.

## Practice

1. Write overloaded `clamp_val` functions for `int` and `double`.
2. Write a `constexpr` factorial function and compute `constexpr int f6 = factorial(6);` at compile time.
3. Demonstrate an intentional ambiguous overload error and fix it cleanly.
