---
title: "09. Strings & <string.h>"
order: 9
readTime: "11 min"
level: "Beginner"
---

# Strings & `<string.h>`

Why does `s1 == s2` compare memory addresses instead of text in C—and why can modifying a single character in `char *msg = "Hello";` crash your program instantly?

## The Mental Model: Read-Only Literals vs Mutable Buffers

A string literal like `"Hello"` lives in **read-only memory**. Pointing `const char *p = "Hello";` gives you a view of those frozen bytes. Creating `char buf[] = "Hello";` copies those 6 bytes (`'H' 'e' 'l' 'l' 'o' '\0'`) onto the writable stack so you can modify them safely.

## Essential `<string.h>` Functions

| Function | Purpose | Safe Practice |
| :--- | :--- | :--- |
| `strlen(s)` | Length excluding `'\0'` | Runs in $O(n)$; cache it outside loops |
| `strcmp(a, b)` | Lexicographical compare | Returns `0` when equal (`strcmp(a, b) == 0`) |
| `snprintf(dst, sz, ...)` | Bounded formatting/copy | Always guarantees `'\0'` termination |
| `strncat(dst, src, rem)` | Bounded append | Pass remaining space: `sizeof(dst) - strlen(dst) - 1` |

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char dest[16];
    // Safer than strcpy/strncpy: always null-terminates and prevents overflow
    snprintf(dest, sizeof(dest), "%s %s", "Hello", "C");

    if (strcmp(dest, "Hello C") == 0) {
        printf("Matched (%zu chars): %s\n", strlen(dest), dest);
    }
    return 0;
}
```

## Character Helpers (`<ctype.h>`) & Safe Parsing (`strtol`)

Never parse numbers with `atoi("abc")`—it silently returns `0` with no way to detect errors! Use `strtol` from `<stdlib.h>` and inspect `endptr` and `errno`. Use `<ctype.h>` (`isalpha`, `isdigit`, `tolower`) with `(unsigned char)` casts.

```c
#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>
#include <errno.h>

int main(void) {
    const char *raw = "42xyz";
    char *end = NULL;
    errno = 0;
    long val = strtol(raw, &end, 10);

    if (errno != 0 || end == raw || *end != '\0') {
        printf("Invalid integer: '%s' (parsed %ld, leftover '%s')\n", raw, val, end);
    }
    printf("Lowercase 'A': %c\n", tolower((unsigned char)'A'));
    return 0;
}
```

## Watch Out: `strncpy` Does Not Guarantee `'\0'`

`strncpy(dst, src, n)` stops without writing a null terminator if `strlen(src) >= n`! Always prefer `snprintf(dst, sizeof(dst), "%s", src)` or manually force `dst[sizeof(dst) - 1] = '\0'`. Also always declare literal pointers as `const char *` so the compiler blocks illegal writes like `p[0] = 'X'`.

## Practice

1. Write a function `to_uppercase(char *s)` using `toupper((unsigned char)s[i])` and test it on a `char[]` buffer.
2. Parse `argv[1]` safely with `strtol`, rejecting empty strings, trailing letters (like `"12abc"`), and overflow (`ERANGE`).
3. Combine first and last names into a fixed 20-byte buffer using `snprintf` and print whether truncation occurred (`written >= sizeof(buf)`).
