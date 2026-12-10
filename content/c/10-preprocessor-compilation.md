---
title: "10. Preprocessor & Compilation"
order: 10
readTime: "9 min"
level: "Intermediate"
---

# Preprocessor & Compilation

Why does `#define SQUARE(x) x * x` turn `SQUARE(2 + 3)` into **`11`** instead of **`25`**—and what actually happens during the four stages that turn `.c` files into an executable?

## The Mental Model: Text Substitution Before Compilation

C builds in four phases: **Preprocessing → Compilation → Assembly → Linking**. The preprocessor (`#include`, `#define`, `#ifdef`) performs blind **text replacement** before the C compiler even sees your code! So `SQUARE(2 + 3)` expands literally to `2 + 3 * 2 + 3 = 11`!

## Safe Macros & Header Guards

```c
#include <stdio.h>

#define PI 3.14159
// Wrap BOTH each argument AND the whole expression in parentheses!
#define SQUARE(x) ((x) * (x))

#ifdef DEBUG
  #define LOG(msg) puts("[DEBUG] " msg)
#else
  #define LOG(msg) ((void)0)
#endif
```

For reusable functions, prefer `static inline int square(int x) { return x * x; }`—it is type-safe and immune to double-evaluation bugs like `SQUARE(i++)`!

## Splitting Multi-File Projects With `.h` Headers

Put public declarations in `.h` with an **include guard** (so including a header twice never causes duplicate-type errors) and implementations in `.c`:

```c
/* mathutil.h */
#ifndef MATHUTIL_H
#define MATHUTIL_H
int add(int a, int b);
#endif
```

```c
/* mathutil.c */
#include "mathutil.h"
int add(int a, int b) { return a + b; }
```

```bash
gcc -Wall -Wextra -std=c17 main.c mathutil.c -o app
```

## Watch Out: Putting Variable Definitions in `.h` Files

Never write `int global_count = 0;` inside a `.h` header included by two `.c` files—the linker will fail with **"multiple definition of `global_count`"**. Declare `extern int global_count;` in `.h` and define it once in `.c`.

## Practice

1. Split a small vector-math utility into `vec.h`, `vec.c`, and `main.c`, and compile them together with `-Wall -Wextra`.
2. Demonstrate why `#define MAX(a, b) ((a) > (b) ? (a) : (b))` behaves dangerously on `MAX(x++, y++)` and rewrite it as `static inline`.
3. Run `gcc -E main.c` to inspect the raw preprocessor output!
