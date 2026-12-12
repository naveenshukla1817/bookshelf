---
title: "04. printf & scanf in Depth"
order: 4
readTime: "4 min"
level: "Beginner"
---

# printf & scanf in Depth

Why does `printf("%u", -1)` print `4294967295` instead of `-1`—and why does a single `scanf("%d")` followed by `scanf("%c")` seem to skip the character input completely?

## The Mental Model: Format Strings Are Type Contracts

C functions do not know the types of extra arguments passed to them. `printf` and `scanf` trust your format specifier (`%d`, `%u`, `%lf`, `%s`) blindly to interpret raw bytes in memory. Break that contract—like passing a `double` to `%d`—and C reads garbage bytes.

## Width, Precision, and Format Specifiers

| Specifier | Meaning | Width / Precision Example | Output (`x = 42`, `pi = 3.14159`) |
| :--- | :--- | :--- | :--- |
| `%d` / `%i` | Signed `int` | `%05d` | `00042` (zero-padded, width 5) |
| `%u` | Unsigned `int` | `%6u` | `    42` (right-aligned, width 6) |
| `%f` | `double` (`printf`) | `%8.2f` | `    3.14` (width 8, 2 decimals) |
| `%x` / `%X` | Hexadecimal | `0x%04X` | `0x002A` |
| `%s` | Null-terminated string | `%-10s` | Left-aligned in 10 columns |

```c
#include <stdio.h>

int main(void) {
    printf("%-10s | %6s | %8s\n", "Item", "Qty", "Price");
    printf("%-10s | %06d | %8.2f\n", "Widget", 7, 19.5);
    return 0;
}
```

## `<limits.h>` and Signed vs `unsigned` Wrap-Around

Include `<limits.h>` for `INT_MAX`, `INT_MIN`, and `UINT_MAX`. **Unsigned** integers wrap around cleanly modulo $2^N$ (`UINT_MAX + 1 == 0`). **Signed** integer overflow is **undefined behavior**—never rely on signed wrap-around!

```c
#include <stdio.h>
#include <limits.h>

int main(void) {
    unsigned int u = UINT_MAX;
    printf("INT_MAX = %d, UINT_MAX = %u\n", INT_MAX, u);
    printf("UINT_MAX + 1 wraps to: %u\n", u + 1);  // guaranteed 0
    return 0;
}
```

## Safe `scanf` Input Handling

Always check `scanf`'s return count, bound string widths (`%19s` for a 20-byte buffer), and put a leading space before `%c` (`" %c"`) to skip leftover `\n` characters in the input buffer.

```c
int age = 0;
char grade = '\0';
if (scanf("%d %c", &age, &grade) == 2) {
    printf("Age: %d, Grade: %c\n", age, grade);
}
```

## Watch Out: Mixing `float` and `double` in `scanf`

`printf` promotes `float` to `double`, so `%f` works for both. `scanf` takes **pointers** and cannot promote! Passing `&my_double` with `%f` corrupts memory—use `%f` for `float *` and **`%lf`** for `double *`.

## Key Takeaways

- Format strings act as strict type contracts: passing a mismatched pointer or value to `printf`/`scanf` causes undefined behavior.
- Use width and precision modifiers (`%-10s`, `%05d`, `%7.2f`) for clean tabular formatting.
- Unsigned arithmetic wraps modulo $2^N$ reliably, while signed overflow is undefined; inspect `<limits.h>` for platform bounds.
- In `scanf`, always check the returned match count, bound `%s` widths, put a leading space in `" %c"` to skip whitespace, and use `%lf` for `double *`.

## Related Chapters

- [Variables, Types & Operators](/book/c/02-variables-types)
- [Arrays & Strings](/book/c/05-arrays-strings)
- [File Input & Output](/book/c/09-file-io)

## Practice

1. Print a 3-row receipt table using `printf` with left-aligned item names (`%-12s`), zero-padded IDs (`%04d`), and 2-decimal prices (`%7.2f`).
2. Print `CHAR_MIN`, `CHAR_MAX`, `INT_MIN`, `INT_MAX`, and `ULLONG_MAX` from `<limits.h>`.
3. Write a loop that reads an integer with `scanf("%d", &n)` and clears invalid non-numeric input from `stdin` using `while (getchar() != '\n')`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
#include <stdio.h>

int main(void) {
    printf("%-12s | %04d | %7.2f\n", "Notebook", 12, 4.50);
    printf("%-12s | %04d | %7.2f\n", "Keyboard", 7, 49.99);
    printf("%-12s | %04d | %7.2f\n", "USB Cable", 104, 8.25);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```c
#include <stdio.h>
#include <limits.h>

int main(void) {
    printf("CHAR_MIN = %d, CHAR_MAX = %d\n", CHAR_MIN, CHAR_MAX);
    printf("INT_MIN  = %d, INT_MAX  = %d\n", INT_MIN, INT_MAX);
    printf("ULLONG_MAX = %llu\n", ULLONG_MAX);
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```c
#include <stdio.h>

int main(void) {
    int n = 0;
    while (1) {
        printf("Enter an integer: ");
        if (scanf("%d", &n) == 1) break;
        int ch;
        while ((ch = getchar()) != '\n' && ch != EOF) {}
        puts("Invalid input, try again.");
    }
    printf("Accepted: %d\n", n);
    return 0;
}
```

</details>
