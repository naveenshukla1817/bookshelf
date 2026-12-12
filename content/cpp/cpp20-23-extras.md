---
title: "25. C++20/23 Extras"
order: 25
readTime: "4 min"
level: "Advanced"
---

# C++20/23 Extras

How can one three-character operator (`<=>`) automatically generate all six comparison operators (`<`, `<=`, `>`, `>=`, `==`, `!=`)—and how do C++20 modules and C++23 `std::print` modernize C++'s oldest quirks?

## The Mental Model: Less Boilerplate, Cleaner Boundaries

C++20 and C++23 target the sharpest rough edges in classic C++: verbose comparison boilerplate, slow text `#include` header copying, stateful generators, and awkward stream formatting.

## The Spaceship Operator (`<=>`)

In C++20, `#include <compare>` and declare `operator<=>` as `= default`. The compiler compares members in declaration order and synthesizes `<`, `<=`, `>`, `>=`, `==`, and `!=` automatically!

```cpp
#include <compare>
#include <iostream>

struct Version {
    int major, minor, patch;
    auto operator<=>(const Version &) const = default;
};

int main() {
    Version v1{2, 1, 0}, v2{2, 3, 0};
    std::cout << std::boolalpha << (v1 < v2) << " " << (v1 != v2) << "\n";  // true true
}
```

## C++20 Modules (`export` / `import`)

Traditional `#include` copy-pastes thousands of header lines into every `.cpp` file. **Modules** compile interfaces once into binary modules, eliminating macro leaks and speeding up large builds:

```cpp
// math_mod.cppm
export module math_mod;
export int square(int x) { return x * x; }
```

```cpp
// main.cpp
import math_mod;
import std;  // C++23 standard library module!
```

## Coroutines Overview & C++23 `std::print`

- **Coroutines** (`co_yield`, `co_await`, `co_return`) let a function pause mid-execution, preserve its local variables, and resume later—ideal for lazy generators (`std::generator<int>` in C++23) and async I/O without callback hell.
- **`std::print`** (C++23 `<print>`) combines `std::format` ergonomics with fast, type-safe output and zero `<iostream>` overhead:

```cpp
#include <print>  // C++23

int main() {
    std::println("C++{} {} is ready!", 23, "std::println");
}
```

## Watch Out: Compiler Support & Custom `<=>` Equality

1. C++20 modules and C++23 `<print>` / `std::generator` require recent toolchains (GCC 14+, Clang 18+, MSVC 19.37+) with `-std=c++23`.
2. If you write a **custom** `operator<=>` body instead of `= default`, C++ does *not* auto-generate `==` and `!=`—you must define `operator==` explicitly too!

## Key Takeaways

- Defaulting `auto operator<=>(const T&) const = default;` in C++20 automatically generates all six comparison operators (`==`, `!=`, `<`, `<=`, `>`, `>=`).
- If you write a custom `operator<=>` body, remember to also define `operator==` explicitly.
- C++20 modules (`export module` / `import`) eliminate textual `#include` copy-pasting and macro leakage across translation units.
- C++23 `<print>` (`std::println`) provides Python-like type-safe formatting without `<iostream>` manipulator verbosity.

## Related Chapters

- [22. Multithreading & C++20 Features](/book/cpp/12-concurrency-cpp20)
- [18. Modern C++ Features](/book/cpp/10-modern-cpp)
- [08. Namespaces, Headers & Multi-File Projects](/book/cpp/namespaces-headers-cmake)

## Practice

1. Create a `PlayerScore` struct (`int points; std::string name;`) with `auto operator<=>(const PlayerScore &) const = default;` and sort a `std::vector<PlayerScore>`.
2. Test `std::println` (or `std::format` if on C++20) to print a formatted table of 3 items.
3. Experiment with compiling a small `export module` file on your compiler (`g++ -std=c++20 -fmodules-ts` or `clang++`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <compare>
#include <string>
#include <vector>

struct PlayerScore {
    int points;
    std::string name;
    auto operator<=>(const PlayerScore &) const = default;
};

int main() {
    std::vector<PlayerScore> board = {{100, "Zed"}, {250, "Ada"}, {100, "Bob"}};
    std::sort(board.begin(), board.end());  // sorts by points, then name!
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <format>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::pair<std::string, double>> items = {
        {"Book", 19.5}, {"Pen", 2.25}, {"Lamp", 34.0}
    };
    for (const auto &[name, price] : items) {
        std::cout << std::format("{:<10} ${:>6.2f}\n", name, price);
    }
}
```

On C++23 toolchains with `<print>`, replace `std::cout << std::format(...)` with `std::println("{:<10} ${:>6.2f}", name, price);`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
# GCC modules example:
g++ -std=c++20 -fmodules-ts -x c++ -c math_mod.cppm -o math_mod.o
g++ -std=c++20 -fmodules-ts main.cpp math_mod.o -o app
```

The compiler writes a Compiled Module Interface (`.gcm` / `.pcm`) during the first step so `import math_mod;` loads pre-parsed declarations without textual header inclusion.

</details>
