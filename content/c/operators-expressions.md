---
title: "03. Operators & Expressions"
order: 3
readTime: "9 min"
level: "Beginner"
---

# Operators & Expressions

Why does `int b = ++a` give a completely different result from `int b = a++`—and why can writing `a & b == 0` silently evaluate the wrong way around in C?

## The Mental Model: Precedence & Value Production

In C, almost every expression produces a value *and* follows strict operator precedence rules. When two operators compete for the same operand, C doesn't guess left-to-right—it consults a built-in hierarchy, and it secretly promotes smaller types like `char` and `short` up to `int` before doing math.

## Arithmetic, Logical, and Bitwise Basics

| Category | Operators | Example | Result / Meaning |
| :--- | :--- | :--- | :--- |
| Arithmetic | `+`, `-`, `*`, `/`, `%` | `17 % 5` | `2` (remainder only for integers) |
| Relational | `==`, `!=`, `<`, `<=`, `>`, `>=` | `5 > 3` | `1` (true) or `0` (false) |
| Logical | `&&`, `||`, `!` | `a > 0 && b > 0` | Short-circuits if left side decides outcome |
| Bitwise | `&`, `|`, `^`, `~`, `<<`, `>>` | `6 & 3` | `2` (operates bit-by-bit on integers) |

```c
#include <stdio.h>

int main(void) {
    int flags = 0b0101;
    // Bitwise AND checks bits; logical && checks truthiness (0 vs non-zero)
    printf("Bitwise: %d, Logical: %d\n", flags & 0b0010, flags && 0b0010);
    return 0;
}
```

## Pre- vs Post-Increment (`++`/`--`) & Ternary (`?:`)

`++x` increments `x` *first* and returns the new value; `x++` returns the *old* value first and increments `x` afterward. Meanwhile, the ternary operator `cond ? a : b` is C's only 3-operand expression—compact `if/else` that returns a value.

```c
#include <stdio.h>

int main(void) {
    int a = 5, b = 5;
    int pre  = ++a;   // a becomes 6, pre is 6
    int post = b++;   // post is 5, b becomes 6

    int max = (a > post) ? a : post;
    printf("pre=%d post=%d max=%d\n", pre, post, max);
    return 0;
}
```

## Integer Promotion & Operator Precedence

Whenever `char` or `short` appears in an arithmetic expression, C **promotes** it to `int` first. Also notice precedence traps: `==` binds *tighter* than `&`, so `(flags & mask) == 0` needs parentheses!

```c
char c1 = 100, c2 = 50;
int sum = c1 + c2;  // c1 and c2 promoted to int before adding (no 8-bit overflow!)
```

## Watch Out: Unsequenced Side Effects

Never modify the same variable twice in one expression, such as `int y = x++ + ++x;` or `arr[i] = i++;`. The C standard leaves the evaluation order undefined, so different compilers produce different results. Split side effects onto separate statements.

## Practice

1. Predict the output of `int x = 3; int y = x++ * 2;` and `int z = ++x * 2;`, then verify with `printf`.
2. Rewrite an `if/else` block that assigns `"Even"` or `"Odd"` using the ternary operator `?:`.
3. Test `(0x0F & 0x04 == 0)` vs `((0x0F & 0x04) == 0)` in a small C program and observe the compiler warning under `-Wall`.
