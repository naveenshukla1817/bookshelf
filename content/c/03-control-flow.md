---
title: "03. Control Flow"
order: 3
readTime: "9 min"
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

## Practice

1. Build a small menu-driven calculator (`+`, `-`, `*`, `/`) using `switch` and handle division by zero.
2. Print FizzBuzz for `1` to `30` using a `for` loop and `if / else if / else`.
3. Write a `do-while` input prompt that keeps asking until the user enters a positive integer.
