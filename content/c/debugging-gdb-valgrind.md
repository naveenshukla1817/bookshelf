---
title: "24. Debugging with gdb & valgrind"
order: 24
readTime: "11 min"
level: "Advanced"
---

# Debugging with `gdb` & `valgrind`

Why guess where a `Segmentation fault (core dumped)` happened by littering 30 `printf` statements across your code—when two CLI tools can freeze the exact crashing line and pinpoint every leaked byte?

## The Mental Model: Live Inspection vs Runtime Instrumentation

`gdb` (GNU Debugger) pauses your running program so you can inspect variables, registers, and the call stack live. `valgrind` runs your binary inside a virtual CPU check-harness that flags invalid reads, uninitialized branches, and leaked `malloc` blocks automatically.

Always compile with **`-g -O0`** (debug symbols enabled, optimization off) before debugging!

## Essential `gdb` Workflow

```bash
gcc -g -O0 -Wall -Wextra buggy.c -o buggy
gdb ./buggy
```

| `gdb` Command | Shorthand | What It Does |
| :--- | :--- | :--- |
| `break main` / `break file.c:24` | `b` | Pause execution at function or line |
| `run arg1` | `r` | Start program with arguments |
| `next` / `step` | `n` / `s` | Step over (`n`) or into (`s`) functions |
| `print ptr` / `print *arr@5` | `p` | Inspect variable or first 5 array items |
| `backtrace` | `bt` | Show full call stack at crash or breakpoint |
| `watch count` | `w` | Pause whenever `count` changes value! |

## Catching Memory Errors With `valgrind`

```bash
valgrind --leak-check=full --show-leak-kinds=all --track-origins=yes ./buggy
```

Look for these critical `valgrind` diagnostics:
- `Invalid write of size 4`: out-of-bounds write (off-by-one buffer overflow!).
- `Conditional jump or move depends on uninitialised value(s)`: reading uninitialized stack/heap memory.
- `definitely lost: 64 bytes in 2 blocks`: `malloc` without matching `free`.

```c
// Classic off-by-one bug valgrind catches immediately:
int *a = malloc(5 * sizeof(int));
a[5] = 10;   // Invalid write of size 4! Valid indices are 0..4
```

## Watch Out: Debugging Optimized (`-O2`) Code

Compiling with `-O2` alongside `-g` lets the compiler reorder lines and eliminate local variables, making `gdb` print `<optimized out>` and jump erratically. Debug with `-g -O0` (plus `-fsanitize=address,undefined`), then switch to `-O2` for release testing.

## Practice

1. Write a deliberate NULL-pointer dereference inside a helper function, run it in `gdb`, and inspect the stack using `bt` and `frame`.
2. Set a `watch` point on a loop variable in `gdb` to stop at the exact iteration when it hits `7`.
3. Create a small program with one off-by-one heap write and one missing `free`, then locate both lines using `valgrind` (or `-fsanitize=address` on Windows/macOS).
