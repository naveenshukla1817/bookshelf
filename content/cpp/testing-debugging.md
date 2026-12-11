---
title: "24. Testing & Debugging C++"
order: 24
readTime: "11 min"
level: "Advanced"
---

# Testing & Debugging C++

How can a single compiler flag (`-fsanitize=address,undefined`) catch hidden buffer overflows and dangling pointers in seconds—before they ever reach production?

## The Mental Model: Fast Automated Checks + Surgical Inspection

In C++, silent memory corruption might not crash immediately—it might corrupt another variable ten functions later. Combine **unit tests** (GoogleTest / Catch2), **runtime sanitizers** (ASan + UBSan), and a **debugger** (`gdb`) to catch bugs at the exact line they happen.

## Unit Testing With GoogleTest or Catch2

Keep business logic in a library target and test it with small, deterministic assertions:

```cpp
// math_test.cpp (GoogleTest)
#include <gtest/gtest.h>

int add(int a, int b) { return a + b; }

TEST(MathTests, HandlesPositiveAndNegative) {
    EXPECT_EQ(add(2, 3), 5);
    EXPECT_EQ(add(-4, 4), 0);
}
```

With Catch2 (`<catch2/catch_test_macros.hpp>`), the syntax is just as clean:

```cpp
TEST_CASE("Addition works", "[math]") {
    REQUIRE(add(2, 3) == 5);
}
```

## Catching Memory Bugs With ASan & UBSan

Compile debug builds with `-g` (debug symbols) plus **AddressSanitizer** and **UndefinedBehaviorSanitizer**:

```bash
g++ -g -O1 -fsanitize=address,undefined -Wall -Wextra main.cpp -o app_dbg
./app_dbg
```

| Sanitizer | Catches |
| :--- | :--- |
| `address` (ASan) | Out-of-bounds array reads/writes, use-after-free, memory leaks |
| `undefined` (UBSan) | Signed integer overflow, null dereference, misaligned access |

## Stepping Through Crashes With `gdb`

When an assertion fails or a segfault occurs, launch `gdb ./app_dbg` to inspect variables and stack frames live:

```bash
gdb ./app_dbg
(gdb) break main.cpp:14   # set breakpoint at line 14
(gdb) run                 # start execution
(gdb) next                # step over one line
(gdb) print total         # inspect variable `total`
(gdb) backtrace           # show full call stack (bt)
```

## Watch Out: Shipping Sanitizers or Optimizing Away Debug Symbols

1. Compiling with `-O3` without `-g` optimizes away variables and line numbers, making `gdb` say `<optimized out>`. Always debug with `-g -O0` (or `-O1` with sanitizers).
2. Sanitizers add runtime memory/CPU overhead—use them in local dev and CI, not release builds.

## Practice

1. Deliberately write an out-of-bounds `std::vector` access (`v[10]` on a 3-element vector) and watch `-fsanitize=address` pinpoint the exact line.
2. Trigger signed integer overflow (`INT_MAX + 1`) and observe `-fsanitize=undefined` report it cleanly.
3. Load a small multi-function program into `gdb`, set a breakpoint, step through with `next`, and inspect the call stack with `bt`.
