---
title: "02. Variables, Types & Operators"
order: 2
readTime: "10 min"
level: "Beginner"
---

# Variables, Types & Operators

Why does `int x = 5 / 2;` silently throw away the `.5` and store `2`—and why can adding `1` to `2147483647` wrap around into a giant **negative** number?

## The Mental Model: Fixed-Size Memory Boxes

Every C variable reserves a fixed number of bytes in memory. Choose the type that fits your data, and remember: integers **truncate** decimals, and signed integer overflow is undefined behavior!

| Type | Typical Size | Format Specifier | Use Case |
| :--- | :---: | :---: | :--- |
| `char` | 1 byte | `%c` | Single ASCII character or tiny int |
| `int` | 4 bytes | `%d` | Standard whole numbers |
| `long` | 4 or 8 bytes | `%ld` | Larger whole numbers |
| `size_t` | 8 bytes (64-bit) | `%zu` | Array sizes & byte counts (`sizeof`) |
| `double` | 8 bytes | `%f` / `%.2f` | Floating-point decimals (prefer over `float`) |

```c
#include <stdio.h>
#include <stdbool.h>  // gives bool, true, false

int main(void) {
    int a = 5, b = 2;
    double exact = (double)a / b;   // cast one operand to avoid integer truncation!
    bool active = true;

    printf("Integer div: %d\n", a / b);     // 2
    printf("Exact div:   %.2f\n", exact);   // 2.50
    printf("Size of int: %zu bytes\n", sizeof(int));
    return 0;
}
```

## Constants & Fixed-Width Types

Use `const` for read-only values and `<stdint.h>` (`int32_t`, `uint8_t`) when exact bit width matters across CPUs.

```c
const double TAX_RATE = 0.18;
```

## Watch Out: Integer Division & Assignment Inside `if`

1. Writing `double ratio = 5 / 2;` still computes integer `2` **first**, then converts it to `2.0`! Cast at least one operand: `(double)5 / 2`.
2. Writing `if (x = 5)` instead of `if (x == 5)` assigns `5` to `x` and evaluates true! Compile with `-Wall` or put constants on the left (`5 == x`) to catch it.

## Practice

1. Convert Celsius to Fahrenheit using `double` arithmetic (`c * 9.0 / 5.0 + 32.0`) and print to 1 decimal place.
2. Print `sizeof` for `char`, `int`, `long`, `double`, and `size_t` on your machine using `%zu`.
3. Explain why `(double)(5 / 2)` gives `2.0` whereas `(double)5 / 2` gives `2.5`.
