---
title: "08. Namespaces, Headers & Multi-File Projects"
order: 8
readTime: "10 min"
level: "Beginner"
---

# Namespaces, Headers & Multi-File Projects

Why does putting `int helper() { return 1; }` inside a `.h` file cause a mysterious **linker error** (`multiple definition of helper`) the moment two `.cpp` files `#include` it?

## The Mental Model: Declarations in Headers, Definitions in `.cpp`

C++ builds programs in two distinct phases:
1. **Compile**: Each `.cpp` file is compiled *independently* into an object file (`.o`), using `#include` headers only as a promise ("this function exists somewhere").
2. **Link**: The linker stitches all `.o` files together. Every non-inline function or global variable may be **declared** many times, but must be **defined** exactly once (the **One Definition Rule**, ODR).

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

## Practice

1. Split a `geometry` namespace (`area`, `perimeter`) across `geometry.h`, `geometry.cpp`, and `main.cpp`.
2. Add a traditional `#ifndef GEOMETRY_H` / `#define GEOMETRY_H` / `#endif` include guard and verify double `#include` compiles cleanly.
3. Write a minimal `CMakeLists.txt` for your multi-file project and build it with `cmake -B build && cmake --build build`.
