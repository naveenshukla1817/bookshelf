---
title: "17. Advanced File I/O"
order: 17
readTime: "11 min"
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

## Practice

1. Write a program that prints the exact byte size of any file passed in `argv[1]` using `fseek` and `ftell`.
2. Copy a binary file byte-by-byte with `fgetc` and `fputc` using `int ch;` and `"rb"` / `"wb"` modes.
3. Store 5 `int` records in a binary file, then use `fseek` in `"r+b"` mode to update record #3 in place without rewriting the file.
