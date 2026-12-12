---
title: "07. Command-Line Args & Program Environment"
order: 7
readTime: "5 min"
level: "Beginner"
---

# Command-Line Args & Program Environment

How does a tool like `gcc -Wall main.c -o app` read flags from the terminal—and how does your OS know whether a command succeeded or failed before chaining the next script step?

## The Mental Model: Talking to the Operating System

`main` isn't isolated from the world. The OS launches your program with an argument count (`argc`) and an array of argument strings (`argv`), listens for your exit status (`0` for success, non-zero for failure), and exposes system error codes via `errno`.

## Reading `argc` and `argv[]`

`argv[0]` is the program name itself, `argv[1]` through `argv[argc - 1]` are the user's arguments, and `argv[argc]` is always `NULL`.

```c
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        fprintf(stderr, "Usage: %s <name>\n", argv[0]);
        return EXIT_FAILURE;  // portable non-zero failure code
    }
    for (int i = 1; i < argc; i++) {
        printf("Arg %d: %s\n", i, argv[i]);
    }
    return EXIT_SUCCESS;      // equivalent to 0
}
```

## `exit()`, `errno`, and `perror()`

Calling `exit(EXIT_FAILURE)` from *any* function flushes open files and terminates the program cleanly. When a standard library or OS call fails (like opening a missing file), it sets the global variable `errno` from `<errno.h>`. Call `perror("context")` to print your message plus the human-readable OS error!

```c
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>

int main(void) {
    FILE *fp = fopen("missing.txt", "r");
    if (!fp) {
        perror("Failed to open missing.txt");  // prints ": No such file or directory"
        exit(EXIT_FAILURE);
    }
    fclose(fp);
    return EXIT_SUCCESS;
}
```

## Catching Logic Bugs Early With `assert()`

Include `<assert.h>` to enforce assumptions during development. If an assertion fails, the program aborts immediately with the exact file and line number. Define `-DNDEBUG` at compile time to strip assertions out of release builds.

```c
#include <assert.h>

double average(const int *arr, int count) {
    assert(arr != NULL && count > 0);  // catches invalid caller bugs immediately
    long sum = 0;
    for (int i = 0; i < count; i++) sum += arr[i];
    return (double)sum / count;
}
```

## Watch Out: Using `assert()` for User Input Validation

Never put user-input checks or side effects inside `assert(...)`—for example `assert(scanf("%d", &x) == 1)`. Compiling with `-DNDEBUG` completely removes `assert()` statements, silently deleting both your check and the `scanf` call! Use `if` for runtime/user errors; use `assert` only for programmer invariants.

## Key Takeaways

- `main(int argc, char *argv[])` receives the argument count and argument strings (`argv[0]` is the executable name, `argv[argc]` is `NULL`).
- Return `EXIT_SUCCESS` (`0`) or `EXIT_FAILURE` (non-zero) so shells and scripts can inspect whether your program succeeded.
- Library and OS failures set `errno`; print clear diagnostics to `stderr` using `perror("context")` or `strerror(errno)`.
- Reserve `assert()` strictly for programmer invariants, because `-DNDEBUG` strips assertions—and any side effects inside them—in release builds.

## Related Chapters

- [Functions](/book/c/04-functions)
- [Strings & `<string.h>`](/book/c/strings-string-h)
- [Systems Programming Intro](/book/c/systems-intro)

## Practice

1. Write a CLI greeter that prints `"Usage: ..."` to `stderr` and exits with `EXIT_FAILURE` if `argc != 2`.
2. Build a CLI calculator `./calc 12 + 5` using `argv[1]`, `argv[2][0]`, and `argv[3]`.
3. Try opening a non-existent file and print the failure using `perror("open")`, checking the exit code in your terminal (`echo $?` or `$LASTEXITCODE`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "Usage: %s <name>\n", argv[0]);
        return EXIT_FAILURE;
    }
    printf("Hello, %s!\n", argv[1]);
    return EXIT_SUCCESS;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Parse operands with `strtod` (safer than `atof`), switch on `argv[2][0]`, and guard against invalid argument counts or division by zero:

```c
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc != 4) {
        fprintf(stderr, "Usage: %s <a> <op> <b>\n", argv[0]);
        return EXIT_FAILURE;
    }
    double a = strtod(argv[1], NULL);
    double b = strtod(argv[3], NULL);
    char op = argv[2][0];
    switch (op) {
        case '+': printf("%.2f\n", a + b); break;
        case '-': printf("%.2f\n", a - b); break;
        case '*': printf("%.2f\n", a * b); break;
        case '/':
            if (b == 0.0) { fprintf(stderr, "Division by zero\n"); return EXIT_FAILURE; }
            printf("%.2f\n", a / b);
            break;
        default: fprintf(stderr, "Unknown operator: %c\n", op); return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Opening `"does_not_exist.txt"` returns `NULL` and sets `errno = ENOENT`. `perror("open")` writes `open: No such file or directory` to `stderr`, and returning `EXIT_FAILURE` sets `$?` / `$LASTEXITCODE` to `1`.

</details>
