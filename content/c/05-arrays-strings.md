---
title: "08. Arrays & Strings"
order: 8
readTime: "5 min"
level: "Beginner"
---

# Arrays & Strings

Why is a C string `"Hi"` actually **3 bytes** long in memory—and why does passing an array into a function erase `sizeof(arr)` so it stops knowing its own length?

## The Mental Model: Contiguous Memory + Sentinel `'\0'` Byte

An array in C is simply a packed row of identical elements sitting side-by-side in RAM—with **zero built-in bounds checking**! A string is just a `char` array ending with a special zero byte `'\0'` (**null terminator**) so functions like `printf("%s")` know where to stop reading.

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "Contiguous Array Slots & Null Terminator (char name[6] = \"Asha\")",
  "caption": "Each char occupies 1 adjacent byte in RAM; functions like strlen() and printf(\"%s\") scan from index 0 until hitting '\\0'.",
  "highlightRange": [0, 4],
  "items": [
    { "label": "'A'", "sub": "[0]", "tone": "accent" },
    { "label": "'s'", "sub": "[1]", "tone": "accent" },
    { "label": "'h'", "sub": "[2]", "tone": "accent" },
    { "label": "'a'", "sub": "[3]", "tone": "accent" },
    { "label": "'\\0'", "sub": "[4]", "tone": "rose" },
    { "label": "'?'", "sub": "[5]", "tone": "default" }
  ],
  "pointersTop": [
    { "index": 0, "label": "name", "tone": "emerald" },
    { "index": 4, "label": "NUL stop", "tone": "rose" }
  ]
}
```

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

## Key Takeaways

- C arrays occupy contiguous memory slots with no runtime bounds checking—valid indexes run from `0` to `n - 1`.
- A C string is a `char` array terminated by a `'\0'` byte; omitting `'\0'` causes string functions to read past the buffer.
- Passing an array to a function decays it to a pointer, so `sizeof(arr)` returns pointer size instead of element count—always pass `len` separately.
- Prefer `fgets()` + `strcspn(line, "\n")` over `gets()` or unbounded `scanf("%s")` to prevent buffer overflows.

## Related Chapters

- [Strings & `<string.h>`](/book/c/strings-string-h)
- [Multi-Dimensional Arrays & VLAs](/book/c/multidim-arrays-vla)
- [Pointers](/book/c/06-pointers)

## Practice

1. Write `double average(const int arr[], size_t len)` and test it on an array of 5 numbers.
2. Read a full line of text safely with `fgets`, strip the `\n`, and reverse the string in place.
3. Build a 3×3 matrix (`int grid[3][3]`) and compute the sum of its main diagonal.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Return `0.0` if `len == 0` to avoid division by zero, accumulate into a `double` (or `long long`) sum, and divide by `(double)len`.

```c
#include <stdio.h>

double average(const int arr[], size_t len) {
    if (len == 0) return 0.0;
    double sum = 0.0;
    for (size_t i = 0; i < len; i++) sum += arr[i];
    return sum / (double)len;
}

int main(void) {
    int nums[] = {10, 20, 30, 40, 55};
    printf("Avg: %.2f\n", average(nums, 5)); // 31.00
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `fgets` to read safely, strip the trailing newline with `strcspn`, and swap characters from both ends moving inward (`i < j`).

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char buf[128];
    if (fgets(buf, sizeof(buf), stdin)) {
        buf[strcspn(buf, "\n")] = '\0';
        size_t i = 0, j = strlen(buf);
        if (j > 0) {
            j--;
            while (i < j) {
                char tmp = buf[i];
                buf[i++] = buf[j];
                buf[j--] = tmp;
            }
        }
        printf("Reversed: %s\n", buf);
    }
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Main diagonal elements satisfy `row == col`, so only a single loop `i = 0..2` summing `grid[i][i]` is needed.

```c
#include <stdio.h>

int main(void) {
    int grid[3][3] = {
        {1, 2, 3},
        {4, 5, 6},
        {7, 8, 9}
    };
    int diag = 0;
    for (int i = 0; i < 3; i++) {
        diag += grid[i][i];
    }
    printf("Main diagonal sum: %d\n", diag); // 1 + 5 + 9 = 15
    return 0;
}
```

</details>
