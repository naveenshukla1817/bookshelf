---
title: "05. Control Flow"
order: 5
readTime: "3 min"
level: "Beginner"
---

# Control Flow

Why does forgetting a single `break;` inside a C `switch` statement cause your program to accidentally execute the *next* case too?

## The Mental Model: Jump Tables and Loop Conditions

C gives you compact branching (`if`/`else`, `switch`) and three loop forms (`for`, `while`, `do-while`). Unlike Python, `switch` cases **fall through** by default unless you stop them with `break;`.

## `if / else` and `switch` Fall-Through

```c
#include <stdio.h>

int main(void) {
    char grade = 'B';

    switch (grade) {
        case 'A':
            puts("Excellent");
            break;
        case 'B':
        case 'C':   // intentional grouping: both B and C print "Passed"
            puts("Passed");
            break;
        default:
            puts("Needs practice");
            break;
    }
    return 0;
}
```

## `for`, `while`, and `do-while`

- `for`: best when you know the start, condition, and step (`for (int i = 0; i < n; i++)`).
- `while`: checks condition *before* running (`0` or more times).
- `do-while`: checks condition *after* running—guaranteed to run **at least once** (ideal for interactive menus!).

```c
int choice;
do {
    printf("Enter 1 to continue, 0 to quit: ");
    scanf("%d", &choice);
} while (choice != 0 && choice != 1);
```

## Watch Out: Semicolon After `for` or `if`

Writing `for (int i = 0; i < 5; i++); { printf("%d", i); }` runs an **empty** loop 5 times because of the stray `;` right after `)`! Always check for accidental semicolons on `if` and `for` headers.

## Key Takeaways

- `switch` cases fall through automatically unless terminated with `break;` (or `return`), so always include `break;` and a `default:` branch.
- Choose `for` for counted loops, `while` for pre-checked conditions, and `do-while` when the body must execute at least once.
- `continue` skips to the next iteration while `break` exits the innermost enclosing loop or `switch`.
- Watch for stray semicolons after `if (...)` or `for (...)`, which silently create empty bodies.

## Related Chapters

- [Operators & Expressions](/book/c/operators-expressions)
- [Functions](/book/c/04-functions)
- [`printf` & `scanf` in Depth](/book/c/printf-scanf-depth)

## Practice

1. Build a small menu-driven calculator (`+`, `-`, `*`, `/`) using `switch` and handle division by zero.
2. Print FizzBuzz for `1` to `30` using a `for` loop and `if / else if / else`.
3. Write a `do-while` input prompt that keeps asking until the user enters a positive integer.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
#include <stdio.h>

int main(void) {
    double a = 0, b = 0;
    char op = '\0';
    if (scanf("%lf %c %lf", &a, &op, &b) != 3) return 1;

    switch (op) {
        case '+': printf("%.2f\n", a + b); break;
        case '-': printf("%.2f\n", a - b); break;
        case '*': printf("%.2f\n", a * b); break;
        case '/':
            if (b == 0.0) puts("Error: division by zero");
            else printf("%.2f\n", a / b);
            break;
        default: puts("Unknown operator"); break;
    }
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Check divisibility by `15` (`3 && 5`) first so multiples of both don't stop at `Fizz`:

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 30; i++) {
        if (i % 15 == 0)      puts("FizzBuzz");
        else if (i % 3 == 0)  puts("Fizz");
        else if (i % 5 == 0)  puts("Buzz");
        else                  printf("%d\n", i);
    }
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
    do {
        printf("Enter a positive integer: ");
        if (scanf("%d", &n) != 1) {
            int ch;
            while ((ch = getchar()) != '\n' && ch != EOF) {}
            n = 0;
        }
    } while (n <= 0);
    printf("You entered %d\n", n);
    return 0;
}
```

</details>
