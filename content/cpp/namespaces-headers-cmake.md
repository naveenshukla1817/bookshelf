---
title: "08. Namespaces, Headers & Multi-File Projects"
order: 8
readTime: "5 min"
level: "Beginner"
---

# Namespaces, Headers & Multi-File Projects

Why does putting `int helper() { return 1; }` inside a `.h` file cause a mysterious **linker error** (`multiple definition of helper`) the moment two `.cpp` files `#include` it?

## The Mental Model: Declarations in Headers, Definitions in `.cpp`

C++ builds programs in two distinct phases:
1. **Compile**: Each `.cpp` file is compiled *independently* into an object file (`.o`), using `#include` headers only as a promise ("this function exists somewhere").
2. **Link**: The linker stitches all `.o` files together. Every non-inline function or global variable may be **declared** many times, but must be **defined** exactly once (the **One Definition Rule**, ODR).

```diagram
{
  "type": "flow",
  "title": "Multi-File Headers -> Compile -> Link Pipeline",
  "caption": "Headers supply declarations via #include, each .cpp translation unit compiles independently to a .o object file, and the linker resolves symbols under the One Definition Rule (ODR).",
  "nodes": [
    { "label": "Headers (.h)", "sub": "Decls & #pragma once", "tone": "default" },
    { "label": "Sources (.cpp)", "sub": "Function definitions", "tone": "accent" },
    { "label": "Object Files (.o)", "sub": "Compiled per-TU", "tone": "amber" },
    { "label": "Executable Binary", "sub": "Linked by ODR", "tone": "emerald" }
  ],
  "edges": ["#include", "g++ -c", "ld / link"]
}
```

## Organizing With `namespace` and Header Guards

Put declarations inside `math_utils.h` guarded by `#pragma once` (or `#ifndef` include guards), and group symbols inside a `namespace` so names never collide:

```cpp
// math_utils.h
#pragma once

namespace math {
    int clamp(int value, int lo, int hi);  // declaration only
}
```

```cpp
// math_utils.cpp
#include "math_utils.h"

namespace math {
    int clamp(int value, int lo, int hi) {
        if (value < lo) return lo;
        if (value > hi) return hi;
        return value;
    }
}
```

```cpp
// main.cpp
#include <iostream>
#include "math_utils.h"

int main() {
    std::cout << math::clamp(150, 0, 100) << "\n";  // 100
}
```

## Scaling Builds With `CMakeLists.txt`

Instead of typing long `g++` commands by hand, `CMake` generates native build files (`Make`, `Ninja`, Visual Studio) from one clean recipe:

```cmake
cmake_minimum_required(VERSION 3.16)
project(CodeShelfApp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(app
    main.cpp
    math_utils.cpp
)
```

Build from your terminal in two commands:

```bash
cmake -B build
cmake --build build
```

## Watch Out: Defining Functions in Headers Without `inline`

If a `.h` file contains a full function body (`int clamp(...) { ... }`) and two `.cpp` files include that header, the linker sees two identical definitions and fails! Fix it by keeping definitions in `.cpp` files (or marking short header functions `inline` / `constexpr`).

## Key Takeaways

- Keep declarations in `.h` headers (with `#pragma once` or `#ifndef` guards) and non-inline function definitions in `.cpp` files to satisfy the One Definition Rule (ODR).
- Group related symbols inside `namespace` blocks so libraries and modules never suffer name collisions.
- Mark short header-defined helper functions `inline` or `constexpr` if multiple `.cpp` files will `#include` them.
- Use `CMakeLists.txt` (`cmake -B build && cmake --build build`) to manage multi-file compilation and linker targets cleanly.

## Related Chapters

- [06. Functions & Overloading](/book/cpp/04-functions-overloading)
- [26. Capstone: Inventory System](/book/cpp/capstone-inventory-system)
- [C: Preprocessor & Compilation](/book/c/10-preprocessor-compilation)

## Practice

1. Split a `geometry` namespace (`area`, `perimeter`) across `geometry.h`, `geometry.cpp`, and `main.cpp`.
2. Add a traditional `#ifndef GEOMETRY_H` / `#define GEOMETRY_H` / `#endif` include guard and verify double `#include` compiles cleanly.
3. Write a minimal `CMakeLists.txt` for your multi-file project and build it with `cmake -B build && cmake --build build`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
// geometry.h
#pragma once
namespace geometry {
    double area(double w, double h);
    double perimeter(double w, double h);
}

// geometry.cpp
#include "geometry.h"
namespace geometry {
    double area(double w, double h) { return w * h; }
    double perimeter(double w, double h) { return 2.0 * (w + h); }
}

// main.cpp
#include <iostream>
#include "geometry.h"
int main() {
    std::cout << geometry::area(3, 4) << " " << geometry::perimeter(3, 4) << "\n";
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#ifndef GEOMETRY_H
#define GEOMETRY_H

namespace geometry {
    double area(double w, double h);
}

#endif  // GEOMETRY_H
```

The first `#include "geometry.h"` defines `GEOMETRY_H`; any subsequent `#include` in the same translation unit skips the body so types and declarations are never redefined.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cmake
cmake_minimum_required(VERSION 3.16)
project(GeometryApp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(geometry_app main.cpp geometry.cpp)
```

Build with `cmake -B build && cmake --build build`.

</details>
