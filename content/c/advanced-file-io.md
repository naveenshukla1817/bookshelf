---
title: "17. Advanced File I/O"
order: 17
readTime: "5 min"
level: "Intermediate"
---

# Advanced File I/O

How can you jump straight to record #400 inside a 2 GB file without reading bytes 0–399—and why can writing a `struct` directly with `fwrite` fail to load on a different CPU architecture?

## The Mental Model: Streams, Cursors, and Buffering

Every `FILE *` maintains an internal **file position cursor** and an in-memory **buffer**. Instead of hitting the disk on every `fputc`, `<stdio.h>` batches writes in RAM until the buffer fills, `fflush(fp)` runs, or `fclose(fp)` executes.

## Random Access: `fseek`, `ftell`, and `rewind`

| Function | Purpose | Typical Pattern |
| :--- | :--- | :--- |
| `fseek(fp, offset, origin)` | Move cursor (`SEEK_SET`, `SEEK_CUR`, `SEEK_END`) | `fseek(fp, idx * sizeof(Rec), SEEK_SET)` |
| `ftell(fp)` | Current byte offset from start | Find file size after `SEEK_END` |
| `rewind(fp)` | Reset cursor to byte `0` and clear errors | Re-read a file from the top |

```c
#include <stdio.h>

long file_size_bytes(FILE *fp) {
    long saved = ftell(fp);
    fseek(fp, 0, SEEK_END);
    long size = ftell(fp);
    fseek(fp, saved, SEEK_SET);  // restore original position
    return size;
}
```

## Character I/O (`fgetc` / `fputc`) & Buffering (`fflush`)

Always store `fgetc(fp)` in an **`int`**, never a `char`! `EOF` is `-1` (outside `unsigned char` range `0..255`), so storing it in `char` can confuse `0xFF` bytes with `EOF` or create infinite loops.

```c
int ch;
while ((ch = fgetc(fp)) != EOF) {
    fputc(ch, stdout);
}
fflush(stdout);  // force buffered output to appear immediately
```

## Binary Portability: Endianness & Struct Padding

Writing raw structs via `fwrite(&s, sizeof(s), 1, fp)` embeds **compiler padding bytes** and **CPU endianness** (little-endian x86 vs big-endian network order). For portable binary files, serialize fixed-width fields (`uint32_t`, `uint8_t`) explicitly in a known byte order (e.g., big-endian) instead of dumping raw structs.

## Watch Out: `fscanf` & `feof` Loop Traps

1. Never write `while (!feof(fp))`—`feof` only turns true *after* a read fails past the end, causing the last line to process twice! Always loop on the read result itself: `while (fgets(...) != NULL)` or `while (fscanf(...) == expected)`.
2. Prefer `fgets` + `sscanf`/`strtol` over raw `fscanf` on messy user files—`fscanf` skips newlines unpredictably when a line is malformed.

## Key Takeaways

- `fseek`, `ftell`, and `rewind` provide random-access byte navigation inside binary files without sequential scanning.
- Always store `fgetc()`'s result in an `int` (not `char`) so `EOF` (`-1`) cannot collide with valid `0xFF` byte values.
- Use `fflush(fp)` when buffered writes must appear immediately (such as prompts or logs).
- Portable binary formats serialize fixed-width integers in a documented byte order instead of dumping raw compiler-padded structs.

## Related Chapters

- [File Input & Output](/book/c/09-file-io)
- [Command-Line Args & Program Environment](/book/c/cli-args-environment)
- [Capstone: Student Record Manager](/book/c/capstone-student-records)

## Practice

1. Write a program that prints the exact byte size of any file passed in `argv[1]` using `fseek` and `ftell`.
2. Copy a binary file byte-by-byte with `fgetc` and `fputc` using `int ch;` and `"rb"` / `"wb"` modes.
3. Store 5 `int` records in a binary file, then use `fseek` in `"r+b"` mode to update record #3 in place without rewriting the file.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Open in `"rb"` mode (crucial on Windows so `\r\n` translation doesn't skew offsets), seek to `SEEK_END`, and read `ftell`:

```c
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc < 2) return 1;
    FILE *fp = fopen(argv[1], "rb");
    if (!fp) { perror("fopen"); return 1; }
    fseek(fp, 0, SEEK_END);
    long sz = ftell(fp);
    fclose(fp);
    printf("%s: %ld bytes\n", argv[1], sz);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```c
#include <stdio.h>

int main(void) {
    FILE *src = fopen("in.bin", "rb");
    FILE *dst = fopen("out.bin", "wb");
    if (!src || !dst) {
        perror("fopen");
        if (src) fclose(src);
        if (dst) fclose(dst);
        return 1;
    }
    int ch;
    while ((ch = fgetc(src)) != EOF) {
        fputc(ch, dst);
    }
    fclose(src);
    fclose(dst);
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Record #3 (1-based) lives at byte offset `2 * sizeof(int)` (0-based index `2`). Seek with `SEEK_SET` and overwrite with `fwrite`:

```c
#include <stdio.h>

int main(void) {
    int nums[5] = {10, 20, 30, 40, 50};
    FILE *fp = fopen("nums.bin", "wb");
    if (!fp) return 1;
    fwrite(nums, sizeof(int), 5, fp);
    fclose(fp);

    fp = fopen("nums.bin", "r+b");
    if (!fp) return 1;
    int updated = 999;
    fseek(fp, 2L * (long)sizeof(int), SEEK_SET);
    fwrite(&updated, sizeof(int), 1, fp);
    fclose(fp);
    return 0;
}
```

</details>
