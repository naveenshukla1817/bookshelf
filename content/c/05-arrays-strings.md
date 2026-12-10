---
title: "05. Arrays & Strings"
order: 5
readTime: "10 min"
level: "Beginner"
---

# Arrays & Strings

Why is a C string `"Hi"` actually **3 bytes** long in memory—and why does passing an array into a function erase `sizeof(arr)` so it stops knowing its own length?

## The Mental Model: Contiguous Memory + Sentinel `'\0'` Byte

An array in C is simply a packed row of identical elements sitting side-by-side in RAM—with **zero built-in bounds checking**! A string is just a `char` array ending with a special zero byte `'\0'` (**null terminator**) so functions like `printf("%s")` know where to stop reading.

```c
#include <stdio.h>
#include <string.h>

int sum_array(const int arr[], size_t len) {  // MUST pass length separately!
    int total = 0;
    for (size_t i = 0; i < len; i++) {
        total += arr[i];
    }
    return total;
}

int main(void) {
    int scores[] = {88, 92, 79, 95};
    size_t n = sizeof(scores) / sizeof(scores[0]);
    printf("Total: %d\n", sum_array(scores, n));

    char name[16] = "Asha";  // holds ['A','s','h','a','\0', ...]
    printf("Length: %zu, sizeof: %zu\n", strlen(name), sizeof(name));  // 4, 16
    return 0;
}
```

## Safe String Input & `<string.h>`

Never use `gets()` (removed from C because it overflows buffers!) and avoid raw `scanf("%s")` without a width cap. Use `fgets()` and `snprintf()`:

```c
char line[64];
if (fgets(line, sizeof(line), stdin)) {
    line[strcspn(line, "\n")] = '\0';  // strip trailing newline cleanly
}
```

## Watch Out: Off-by-One Buffer Overflow & Decay

1. Accessing `scores[4]` on a 4-element array reads random memory (undefined behavior!). Valid indexes are always `0` to `n - 1`.
2. Inside `sum_array(const int arr[], ...)`, `arr` **decays to a pointer**, so `sizeof(arr)` returns pointer size (`8` bytes), NOT array byte size! Always compute `sizeof(arr) / sizeof(arr[0])` in the caller where the full array is visible.

## Practice

1. Write `double average(const int arr[], size_t len)` and test it on an array of 5 numbers.
2. Read a full line of text safely with `fgets`, strip the `\n`, and reverse the string in place.
3. Build a 3×3 matrix (`int grid[3][3]`) and compute the sum of its main diagonal.
