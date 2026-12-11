---
title: "16. File Input & Output"
order: 16
readTime: "10 min"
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

## Practice

1. Write a C program that copies a text file line-by-line into a backup file with line numbers prefixed.
2. Append a timestamped entry to a log file using `"a"` mode and handle `fopen` failure with `perror()`.
3. Save an array of 3 `Record` structs to a binary `.bin` file with `fwrite` and read them back with `fread`.
