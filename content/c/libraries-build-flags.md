---
title: "19. Libraries & Build Flags"
order: 19
readTime: "12 min"
level: "Advanced"
---

# Libraries & Build Flags

Why do large C projects compile individual `.c` files into `.o` object files instead of recompiling everything at once—and what is the real difference between linking a `.a` static archive and a `.so` shared library?

## The Mental Model: Separate Compilation & Linking

Compiling a 100-file codebase from scratch every time you edit one line is slow. Instead, the compiler turns each `.c` file into an **object file (`.o`)** once, and the linker combines `.o` files plus libraries into the final executable.

## Key Compiler Stages & Optimization Flags

| Flag | Stage / Effect | When to Use |
| :--- | :--- | :--- |
| `-S` | Stop after generating assembly (`.s`) | Inspect CPU instructions emitted by `gcc` |
| `-c` | Compile to relocatable object file (`.o`) | Incremental builds & building libraries |
| `-g` | Embed debug symbols | Development with `gdb` / `valgrind` |
| `-O2` | Aggressive safe optimizations | Production release builds |
| `-Wall -Wextra -Werror` | Turn warnings into hard errors | CI pipelines & strict code quality |

## Static (`.a`) vs Shared (`.so`) Libraries

A **static library (`libmathx.a`)** copies its machine code directly into your binary using `ar`. A **shared library (`libmathx.so`)** is loaded dynamically at runtime, saving RAM across processes.

```bash
# 1. Static library (.a)
gcc -Wall -O2 -c mathx.c -o mathx.o
ar rcs libmathx.a mathx.o
gcc main.c -L. -lmathx -o app_static

# 2. Shared library (.so) — requires Position Independent Code (-fPIC)
gcc -Wall -O2 -fPIC -c mathx.c -o mathx.o
gcc -shared mathx.o -o libmathx.so
gcc main.c -L. -lmathx -Wl,-rpath,. -o app_shared
```

## Clean `Makefile` With Pattern Rules

```makefile
CC      := gcc
CFLAGS  := -Wall -Wextra -std=c17 -O2
SRCS    := main.c mathx.c
OBJS    := $(SRCS:.c=.o)
TARGET  := app

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) $^ -o $@

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(OBJS) $(TARGET)
```

- `$@` = target name, `$<` = first prerequisite, `$^` = all prerequisites.

## Watch Out: Linker Library Order Matters

With static libraries, the GNU linker scans left-to-right! Writing `gcc -L. -lmathx main.o` fails with `undefined reference` because `main.o` appears *after* `-lmathx`. Always place libraries **after** the `.o` files that call them: `gcc main.o -L. -lmathx`.

## Practice

1. Run `gcc -S -O2 mathx.c` and inspect the generated `.s` assembly file to see how `-O2` simplifies loops.
2. Package two utility functions into `libutils.a` with `ar rcs` and link them into `main.c`.
3. Write a `Makefile` with `%.o: %.c` pattern rules and verify `make` only recompiles modified `.c` files.
