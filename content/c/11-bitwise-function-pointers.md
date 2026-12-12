---
title: "20. Bitwise Operations & Function Pointers"
order: 20
readTime: "3 min"
level: "Advanced"
---

# Bitwise Operations & Function Pointers

How do operating systems pack 8 boolean permissions into a single byte—and how can C's built-in `qsort` sort *any* custom struct array without knowing its type ahead of time?

## The Mental Model: Hardware Switches & Callable Addresses

At the lowest level, integers are rows of `0`/`1` switches you flip with `&`, `|`, `^`, `~`, `<<`, `>>`. Meanwhile, functions live at memory addresses too—so passing a **function pointer** lets generic C algorithms call back into your custom logic!

## Bitmasks & Flags (Always Use Unsigned Types!)

```c
#include <stdio.h>
#include <stdint.h>

#define PERM_READ  (1u << 0)  /* 0001 */
#define PERM_WRITE (1u << 1)  /* 0010 */
#define PERM_EXEC  (1u << 2)  /* 0100 */

int main(void) {
    uint8_t flags = PERM_READ | PERM_WRITE;  // set READ and WRITE
    flags &= (uint8_t)~PERM_WRITE;           // clear WRITE
    flags ^= PERM_EXEC;                      // toggle EXEC

    if (flags & PERM_READ) {
        puts("Read permission active");
    }
    return 0;
}
```

## Function Pointers & `qsort` Callbacks

```c
#include <stdio.h>
#include <stdlib.h>

int cmp_asc(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);  // avoids `x - y` signed overflow bug!
}

int main(void) {
    int nums[] = {42, 7, 19, 3};
    size_t n = sizeof(nums) / sizeof(nums[0]);

    qsort(nums, n, sizeof(nums[0]), cmp_asc);
    for (size_t i = 0; i < n; i++) printf("%d ", nums[i]);
    return 0;
}
```

## Watch Out: `return a - b;` Overflow in `qsort`

Writing `return *(int*)a - *(int*)b;` fails on extreme values like `INT_MIN - 1` due to signed overflow! Always use `(x > y) - (x < y)` instead.

## Key Takeaways

- Always use unsigned integer types (`uint8_t`, `uint32_t`) for bitmasks and bit shifts to avoid undefined signed-shift behavior.
- Set bits with `|=`, clear bits with `&= ~mask`, toggle bits with `^=`, and test bits with `(flags & mask) != 0`.
- Function pointers let algorithms like `qsort` and dispatch tables invoke caller-supplied callbacks at runtime.
- In `qsort` comparators, return `(x > y) - (x < y)` instead of `x - y` to eliminate signed subtraction overflow.

## Related Chapters

- [Operators & Expressions](/book/c/operators-expressions)
- [Advanced Pointers](/book/c/advanced-pointers)
- [Algorithms & Big-O](/book/c/algorithms-big-o)

## Practice

1. Write `set_bit`, `clear_bit`, and `toggle_bit` helpers operating on `uint32_t *mask`.
2. Sort an array of `Book` structs by `chapters` descending using `qsort`.
3. Create a dispatch table `int (*ops[2])(int, int) = {add, sub};` and invoke each via index.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use `1u << bit` so the shift operates on an unsigned 32-bit integer:

```c
#include <stdint.h>

void set_bit(uint32_t *mask, unsigned bit)    { *mask |= (1u << bit); }
void clear_bit(uint32_t *mask, unsigned bit)  { *mask &= ~(1u << bit); }
void toggle_bit(uint32_t *mask, unsigned bit) { *mask ^= (1u << bit); }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Cast `const void *` parameters to `const Book *` and flip the comparison `(b->chapters > a->chapters) - (b->chapters < a->chapters)` for descending order:

```c
#include <stdlib.h>

typedef struct { char name[32]; int chapters; } Book;

int cmp_books_desc(const void *pa, const void *pb) {
    const Book *a = pa;
    const Book *b = pb;
    return (b->chapters > a->chapters) - (b->chapters < a->chapters);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```c
#include <stdio.h>

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }

int main(void) {
    int (*ops[2])(int, int) = {add, sub};
    printf("add: %d, sub: %d\n", ops[0](10, 4), ops[1](10, 4)); // 14, 6
    return 0;
}
```

</details>
