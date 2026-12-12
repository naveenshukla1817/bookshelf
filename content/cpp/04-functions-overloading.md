---
title: "06. Functions & Overloading"
order: 6
readTime: "3 min"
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

## Key Takeaways

- Function overloading resolves at compile time based on parameter count and types, giving callers clean shared names with zero runtime dispatch cost.
- `constexpr` functions execute at compile time when given constant inputs and fall back to normal runtime execution for dynamic arguments.
- Define default arguments only in the header declaration, and avoid overloads whose parameter lists overlap ambiguously when defaults are omitted.

## Related Chapters

- [03. Variables, Types & References](/book/cpp/02-variables-types)
- [08. Namespaces, Headers & Multi-File Projects](/book/cpp/namespaces-headers-cmake)
- [13. Templates](/book/cpp/07-templates)

## Practice

1. Write overloaded `clamp_val` functions for `int` and `double`.
2. Write a `constexpr` factorial function and compute `constexpr int f6 = factorial(6);` at compile time.
3. Demonstrate an intentional ambiguous overload error and fix it cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
int clamp_val(int v, int lo, int hi) {
    return (v < lo) ? lo : (v > hi ? hi : v);
}

double clamp_val(double v, double lo, double hi) {
    return (v < lo) ? lo : (v > hi ? hi : v);
}
```

The compiler selects the `int` or `double` overload statically from the argument types.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
constexpr int factorial(int n) {
    int res = 1;
    for (int i = 2; i <= n; ++i) res *= i;
    return res;
}

constexpr int f6 = factorial(6);  // 720 computed during compilation
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
void log_val(int a) {}
void log_val(int a, int b = 0) {}
// log_val(5);  // ERROR: ambiguous call! Both overloads match 1 int argument.
```

Fix it by removing the redundant single-argument overload `void log_val(int a)` so `void log_val(int a, int b = 0)` handles both 1-argument and 2-argument calls unambiguously.

</details>
