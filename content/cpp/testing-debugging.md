---
title: "24. Testing & Debugging C++"
order: 24
readTime: "4 min"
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

## Key Takeaways

- Keep business logic decoupled from `main()` so unit test frameworks like GoogleTest or Catch2 can test functions directly.
- Run dev and CI builds with `-g -O1 -fsanitize=address,undefined` to catch buffer overflows, leaks, use-after-free, and signed overflow immediately.
- Use `gdb` (`break`, `run`, `next`, `print`, `backtrace`) on `-g -O0` binaries so variables are not optimized away.
- Reserve sanitizers for testing and CI, and ship release builds compiled with `-O2` or `-O3`.

## Related Chapters

- [08. Namespaces, Headers & Multi-File Projects](/book/cpp/namespaces-headers-cmake)
- [19. Error Handling in Depth](/book/cpp/error-handling-depth)
- [26. Capstone: Inventory System](/book/cpp/capstone-inventory-system)

## Practice

1. Deliberately write an out-of-bounds `std::vector` access (`v[10]` on a 3-element vector) and watch `-fsanitize=address` pinpoint the exact line.
2. Trigger signed integer overflow (`INT_MAX + 1`) and observe `-fsanitize=undefined` report it cleanly.
3. Load a small multi-function program into `gdb`, set a breakpoint, step through with `next`, and inspect the call stack with `bt`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <vector>
int main() {
    std::vector<int> v = {1, 2, 3};
    return v[10];  // AddressSanitizer: heap-buffer-overflow at main.cpp:4
}
```

Compile with `g++ -g -O1 -fsanitize=address main.cpp -o dbg && ./dbg` to see the exact file, line, and byte offset.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <climits>
#include <iostream>
int main() {
    int x = INT_MAX;
    std::cout << (x + 1) << "\n";  // UBSan: signed integer overflow
}
```

Compile with `g++ -g -O1 -fsanitize=undefined main.cpp -o ubsan && ./ubsan` to catch the undefined behavior immediately.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Compile with `g++ -g -O0 main.cpp -o app`, then run:

```bash
gdb ./app
(gdb) break helper_fn
(gdb) run
(gdb) next
(gdb) bt
```

`bt` (`backtrace`) prints every active call frame from `helper_fn` back up to `main()`.

</details>
