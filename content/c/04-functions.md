---
title: "06. Functions"
order: 6
readTime: "3 min"
level: "Beginner"
---

# Functions

Why does calling a function defined *below* `main()` fail unless you declare a prototype at the top—and why does `swap(a, b)` inside a function fail to swap the caller's variables?

## The Mental Model: Top-Down Compiler & Copy-on-Entry (Pass by Value)

The C compiler reads your file strictly **top to bottom**. If `main()` calls `add()` before seeing `add()`'s signature, it complains. A **function prototype** tells the compiler the return type and parameters upfront. And whenever you pass a variable to a C function, C sends a **copy**—changes to the parameter stay local unless you pass a pointer (coming in Chapter 6!).

```c
#include <stdio.h>

// Prototypes (declarations)
int add(int a, int b);
unsigned long long factorial(int n);

int main(void) {
    printf("Sum: %d\n", add(4, 6));
    printf("5! = %llu\n", factorial(5));
    return 0;
}

int add(int a, int b) {
    return a + b;
}

unsigned long long factorial(int n) {
    if (n <= 1) return 1;            // base case stops recursion!
    return (unsigned long long)n * factorial(n - 1);
}
```

## Local Scope & `static` Local Variables

Normal local variables live on the **stack** and vanish when the function returns. Adding `static` inside a function keeps that variable alive across calls while staying private to the function.

```c
void count_calls(void) {
    static int calls = 0;  // initialized once; persists across calls!
    calls++;
    printf("Called %d time(s)\n", calls);
}
```

## Watch Out: Missing Base Case in Recursion (Stack Overflow)

Every recursive call pushes a new stack frame. Forgetting the base case (`if (n <= 1) return 1;`) or calling with negative `n` exhausts the call stack and crashes with a **segmentation fault**.

## Key Takeaways

- C parses files top-to-bottom, so declare function prototypes above `main()` (or in `.h` headers) before calling functions defined later.
- Arguments in C are passed by value (copied); mutating a parameter never alters the caller's variable unless a pointer is passed.
- Local variables live on the stack for a single call, whereas `static` local variables retain their state across calls.
- Recursive functions must guard every path with a terminating base case to prevent stack overflow.

## Related Chapters

- [Control Flow](/book/c/03-control-flow)
- [Pointers](/book/c/06-pointers)
- [Preprocessor & Compilation](/book/c/10-preprocessor-compilation)

## Practice

1. Write `int max_of_three(int a, int b, int c)` with a prototype above `main()` and definition below `main()`.
2. Implement `int power(int base, int exp)` recursively and trace each stack frame for `power(2, 4)`.
3. Try modifying a caller's `int x = 10` inside `void bump(int n) { n++; }` to observe pass-by-value firsthand.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
#include <stdio.h>

int max_of_three(int a, int b, int c);

int main(void) {
    printf("Max: %d\n", max_of_three(14, 29, 8)); // 29
    return 0;
}

int max_of_three(int a, int b, int c) {
    int m = (a > b) ? a : b;
    return (c > m) ? c : m;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

For `power(2, 4)`, frames stack as `power(2,4)` -> `2 * power(2,3)` -> `2 * power(2,2)` -> `2 * power(2,1)` -> `2 * power(2,0)` (= `1`), unwinding to `1 -> 2 -> 4 -> 8 -> 16`.

```c
int power(int base, int exp) {
    if (exp <= 0) return 1;
    return base * power(base, exp - 1);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`bump(x)` copies `10` into a separate stack parameter `n`; incrementing `n` changes only that local copy, so `x` in `main()` remains `10`. To modify `x` in `main()`, `bump` must accept `int *n` and be called as `bump(&x)`.

</details>
