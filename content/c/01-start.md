---
title: "01. Getting Started with C"
order: 1
readTime: "3 min"
level: "Beginner"
---

# Getting Started with C

Why are Linux, Windows, Python's interpreter, and microcontrollers all built on C—a language created over 50 years ago—and what actually happens between saving `main.c` and running `./app`?

## The Mental Model: Direct Control Over Hardware

Python translates your code line-by-line at runtime. **C compiles directly into native CPU machine instructions** with zero hidden garbage collector or runtime overhead. You write `.c` source files, a compiler (`gcc` or `clang`) translates them into an executable binary, and the OS runs `main()`.

```c
#include <stdio.h>   // gives us printf and puts

int main(void) {
    printf("Hello, C!\n");
    return 0;        // 0 tells the OS "program succeeded"
}
```

## Compiling and Running With Warnings Enabled

Always compile with `-Wall -Wextra` so the compiler catches subtle bugs before you ever run the binary:

```bash
gcc -Wall -Wextra -std=c17 main.c -o app
./app
```

- `-std=c17`: Targets the modern C17 standard.
- `-o app`: Names the compiled executable `app` (instead of `a.out`).

## Reading Input Safely

```c
#include <stdio.h>

int main(void) {
    int age = 0;
    printf("Enter your age: ");
    if (scanf("%d", &age) == 1) {  // `&age` passes the memory address of `age`
        printf("Next year: %d\n", age + 1);
    }
    return 0;
}
```

## Watch Out: Uninitialized Variables & Missing Return

In Python, variables always hold a known value. In C, writing `int x;` without `= 0` leaves **random garbage bytes** from previous RAM inside `x`! Always initialize variables when declaring them.

## Key Takeaways

- C compiles directly into native CPU machine code via `gcc` or `clang`, with `main()` as the OS entry point.
- Always compile with `-Wall -Wextra -std=c17` so the compiler flags uninitialized variables, bad format specifiers, and type mismatches early.
- Initialize every variable upon declaration (`int x = 0;`)—uninitialized local variables hold unpredictable stack garbage.
- Check the return value of `scanf()` to verify how many fields were actually parsed before using them.

## Related Chapters

- [Variables, Types & Operators](/book/c/02-variables-types)
- [`printf` & `scanf` in Depth](/book/c/printf-scanf-depth)
- [Preprocessor & Compilation](/book/c/10-preprocessor-compilation)

## Practice

1. Write and compile a `hello.c` program using `-Wall -Wextra -std=c17` that prints your name and current year.
2. Read two integers with `scanf` and print their sum and product—verify the return value of `scanf` equals `2`.
3. Declare an uninitialized `int x;` vs initialized `int y = 0;` and observe the compiler warning when `-Wall` is turned on.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Save as `hello.c` and compile with `gcc -Wall -Wextra -std=c17 hello.c -o hello`:

```c
#include <stdio.h>

int main(void) {
    printf("Name: Ada Lovelace, Year: %d\n", 2026);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`scanf("%d %d", &a, &b)` returns the count of successfully matched items (`2`). If the user enters non-numeric text, it returns `< 2`:

```c
#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    printf("Enter two integers: ");
    if (scanf("%d %d", &a, &b) == 2) {
        printf("Sum = %d, Product = %d\n", a + b, a * b);
    } else {
        fprintf(stderr, "Invalid input.\n");
        return 1;
    }
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Printing an uninitialized `int x;` causes `gcc -Wall` to emit `warning: 'x' is used uninitialized [-Wuninitialized]`. Initializing `int y = 0;` eliminates both the warning and random garbage output.

</details>
