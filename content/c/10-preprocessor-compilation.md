---
title: "18. Preprocessor & Compilation"
order: 18
readTime: "4 min"
level: "Intermediate"
---

# Preprocessor & Compilation

Why does `#define SQUARE(x) x * x` turn `SQUARE(2 + 3)` into **`11`** instead of **`25`**—and what actually happens during the four stages that turn `.c` files into an executable?

## The Mental Model: Text Substitution Before Compilation

C builds in four phases: **Preprocessing → Compilation → Assembly → Linking**. The preprocessor (`#include`, `#define`, `#ifdef`) performs blind **text replacement** before the C compiler even sees your code! So `SQUARE(2 + 3)` expands literally to `2 + 3 * 2 + 3 = 11`!

```diagram
{
  "type": "flow",
  "title": "C Compilation Pipeline: Preprocess -> Compile -> Assemble -> Link",
  "caption": "Each .c source file passes through cpp, cc1, and as into a .o object file before ld links objects and libraries into the final executable.",
  "nodes": [
    { "id": "pp", "label": "1. Preprocess", "sub": "cpp -> .i expanded C", "tone": "accent" },
    { "id": "cc", "label": "2. Compile", "sub": "cc1 -> .s assembly", "tone": "amber" },
    { "id": "as", "label": "3. Assemble", "sub": "as -> .o machine code", "tone": "emerald" },
    { "id": "ld", "label": "4. Link", "sub": "ld -> executable app", "tone": "rose" }
  ],
  "edges": ["-E", "-S", "-c"]
}
```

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

## Key Takeaways

- C builds in four distinct stages: Preprocessing (`.i`), Compilation (`.s`), Assembly (`.o`), and Linking (final binary).
- Always parenthesize both macro parameters and the full macro body, or prefer `static inline` functions to avoid operator-precedence and double-evaluation bugs.
- Protect every `.h` header with `#ifndef` / `#define` / `#endif` include guards to allow safe multi-file inclusion.
- Put declarations (`extern` variables, function prototypes) in `.h` files and single definitions in `.c` files to avoid linker multiple-definition errors.

## Related Chapters

- [Libraries & Build Flags](/book/c/libraries-build-flags)
- [Functions](/book/c/04-functions)
- [Getting Started with C](/book/c/01-start)

## Practice

1. Split a small vector-math utility into `vec.h`, `vec.c`, and `main.c`, and compile them together with `-Wall -Wextra`.
2. Demonstrate why `#define MAX(a, b) ((a) > (b) ? (a) : (b))` behaves dangerously on `MAX(x++, y++)` and rewrite it as `static inline`.
3. Run `gcc -E main.c` to inspect the raw preprocessor output!

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Put the `Vec2` struct and function prototypes inside a guarded `vec.h`, define the functions in `vec.c`, and call them from `main.c`:

```c
/* vec.h */
#ifndef VEC_H
#define VEC_H
typedef struct { double x, y; } Vec2;
Vec2 vec_add(Vec2 a, Vec2 b);
#endif

/* vec.c */
#include "vec.h"
Vec2 vec_add(Vec2 a, Vec2 b) { return (Vec2){a.x + b.x, a.y + b.y}; }

/* main.c */
#include <stdio.h>
#include "vec.h"
int main(void) {
    Vec2 r = vec_add((Vec2){1.0, 2.0}, (Vec2){3.0, 4.0});
    printf("(%.1f, %.1f)\n", r.x, r.y);
    return 0;
}
```
Compile with `gcc -Wall -Wextra -std=c17 main.c vec.c -o app`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`MAX(x++, y++)` expands to `((x++) > (y++) ? (x++) : (y++))`, incrementing the larger argument **twice**! Replacing it with `static inline` evaluates each argument exactly once:

```c
static inline int max_int(int a, int b) {
    return (a > b) ? a : b;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Running `gcc -E main.c` (or `gcc -E main.c -o main.i`) stops right after Stage 1 (Preprocessing). You will see `<stdio.h>` declarations pasted in full, comments stripped, and all `#define` macros replaced with literal text at the bottom of the output.

</details>
