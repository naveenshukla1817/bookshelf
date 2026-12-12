---
title: "24. Debugging with gdb & valgrind"
order: 24
readTime: "4 min"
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

## Key Takeaways

- Always compile debug builds with `-g -O0` so `gdb` retains full line tables and local variable values instead of `<optimized out>`.
- Use `gdb` commands `b` (breakpoint), `r` (run), `n`/`s` (step over/into), `p` (print), `bt` (backtrace), and `w` (watchpoint) to isolate crashes interactively.
- Run `valgrind --leak-check=full --track-origins=yes` (or `-fsanitize=address,undefined`) to catch out-of-bounds accesses, uninitialized reads, and heap leaks automatically.
- Switch back to `-O2` only after bugs are resolved and sanitized tests pass.

## Related Chapters

- [Linked Lists, Debugging & Build Tools](/book/c/12-data-structures-debugging)
- [Memory Layout & Memory Bugs](/book/c/memory-layout-bugs)
- [Libraries & Build Flags](/book/c/libraries-build-flags)

## Practice

1. Write a deliberate NULL-pointer dereference inside a helper function, run it in `gdb`, and inspect the stack using `bt` and `frame`.
2. Set a `watch` point on a loop variable in `gdb` to stop at the exact iteration when it hits `7`.
3. Create a small program with one off-by-one heap write and one missing `free`, then locate both lines using `valgrind` (or `-fsanitize=address` on Windows/macOS).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```c
void crash_here(int *p) {
    *p = 10; // SIGSEGV when p == NULL
}

int main(void) {
    crash_here(NULL);
    return 0;
}
```
Compile with `gcc -g -O0 crash.c -o crash`, start `gdb ./crash`, enter `r`. When it stops at `SIGSEGV`, `bt` shows `#0 crash_here (p=0x0) at crash.c:2` and `#1 main () at crash.c:6`; `frame 1` switches context to `main`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Break at the start of the function (`b main`), run (`r`), then set a conditional watchpoint in `gdb`:
```text
(gdb) watch i == 7
(gdb) continue
```
`gdb` halts on the exact iteration where `i` transitions to `7` and prints both the old and new values.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Compiling `gcc -g -O0 bug.c -o bug` and running `valgrind --leak-check=full ./bug` reports:
1. `Invalid write of size 4` at `a[5] = 10;` (`0 bytes after a block of size 20 alloc'd`).
2. `definitely lost: 20 bytes in 1 blocks` pointing to the `malloc(5 * sizeof(int))` line where `free(a)` was omitted.
Fixing the index to `< 5` and adding `free(a)` produces `All heap blocks were freed -- no leaks are possible`.

</details>
