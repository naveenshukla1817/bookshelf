---
title: "01. Getting Started with C"
order: 1
readTime: "8 min"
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

## Practice

1. Write and compile a `hello.c` program using `-Wall -Wextra -std=c17` that prints your name and current year.
2. Read two integers with `scanf` and print their sum and product—verify the return value of `scanf` equals `2`.
3. Declare an uninitialized `int x;` vs initialized `int y = 0;` and observe the compiler warning when `-Wall` is turned on.
