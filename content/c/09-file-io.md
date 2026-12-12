---
title: "16. File Input & Output"
order: 16
readTime: "5 min"
level: "Intermediate"
---

# File Input & Output

Why can opening a file in `"w"` mode wipe out 500 lines of data instantly—and why does Windows corrupt binary files if you leave a single `'b'` out of `"rb"`?

## The Mental Model: Streams That Must Be Checked and Closed

C treats files as `FILE *` streams via `<stdio.h>`. Unlike higher-level languages, `fopen` does **not** throw exceptions—it returns `NULL` when a file doesn't exist or permissions fail.

## File Modes at a Glance

- `"r"`: Read text (fails if missing).
- `"w"`: Write text (**erases existing file** or creates new!).
- `"a"`: Append text to the end.
- `"rb"`, `"wb"`: Binary read/write (essential on Windows so `\n` isn't translated to `\r\n`!).

```c
#include <stdio.h>

int main(void) {
    FILE *out = fopen("log.txt", "w");
    if (!out) {
        perror("Failed to open log.txt");
        return 1;
    }
    fprintf(out, "Session started: chapter %d\n", 9);
    fclose(out);

    FILE *in = fopen("log.txt", "r");
    if (!in) return 1;

    char buf[256];
    while (fgets(buf, sizeof(buf), in)) {
        printf("Read: %s", buf);
    }
    fclose(in);
    return 0;
}
```

## Reading and Writing Binary Structs (`fread` / `fwrite`)

```c
typedef struct { int id; double score; } Record;

Record r = {1, 98.5};
FILE *bin = fopen("data.bin", "wb");
if (bin) {
    fwrite(&r, sizeof(Record), 1, bin);
    fclose(bin);
}
```

## Watch Out: The `while (!feof(file))` Bug

Never loop with `while (!feof(fp))`! `feof()` only turns true **after** a read attempt hits the end of the file, causing the last line to process twice. Always loop directly on `while (fgets(...) != NULL)` or `fread(...) == 1`.

## Key Takeaways

- Always check `fopen()` against `NULL` (using `perror()` to diagnose failures) and close every opened stream with `fclose()`.
- Remember `"w"` truncates existing files immediately; use `"a"` to append and `"rb"`/`"wb"` for binary streams (especially on Windows).
- Read line-by-line with `while (fgets(...) != NULL)` or binary items with `fread(...) == count`, never `while (!feof(fp))`.
- Binary `fwrite`/`fread` transfers raw memory bytes fast, though structs with pointers should never be dumped directly to disk.

## Related Chapters

- [Advanced File I/O](/book/c/advanced-file-io)
- [Structs, Unions & Enums](/book/c/07-structs-enums)
- [Capstone: Student Record Manager](/book/c/capstone-student-records)

## Practice

1. Write a C program that copies a text file line-by-line into a backup file with line numbers prefixed.
2. Append a timestamped entry to a log file using `"a"` mode and handle `fopen` failure with `perror()`.
3. Save an array of 3 `Record` structs to a binary `.bin` file with `fwrite` and read them back with `fread`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
#include <stdio.h>

int main(void) {
    FILE *in = fopen("notes.txt", "r");
    FILE *out = fopen("notes.bak", "w");
    if (!in || !out) {
        perror("fopen");
        if (in) fclose(in);
        if (out) fclose(out);
        return 1;
    }
    char line[512];
    int num = 1;
    while (fgets(line, sizeof(line), in)) {
        fprintf(out, "%4d: %s", num++, line);
    }
    fclose(in);
    fclose(out);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```c
#include <stdio.h>
#include <time.h>

int main(void) {
    FILE *fp = fopen("app.log", "a");
    if (!fp) {
        perror("Failed to open app.log");
        return 1;
    }
    time_t now = time(NULL);
    fprintf(fp, "[%ld] Event logged\n", (long)now);
    fclose(fp);
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```c
#include <stdio.h>

typedef struct { int id; double score; } Record;

int main(void) {
    Record out[3] = {{1, 91.5}, {2, 84.0}, {3, 97.25}};
    FILE *wb = fopen("records.bin", "wb");
    if (!wb) { perror("wb"); return 1; }
    fwrite(out, sizeof(Record), 3, wb);
    fclose(wb);

    Record in[3] = {0};
    FILE *rb = fopen("records.bin", "rb");
    if (!rb) { perror("rb"); return 1; }
    size_t n = fread(in, sizeof(Record), 3, rb);
    fclose(rb);
    for (size_t i = 0; i < n; i++) {
        printf("id=%d score=%.2f\n", in[i].id, in[i].score);
    }
    return 0;
}
```

</details>
