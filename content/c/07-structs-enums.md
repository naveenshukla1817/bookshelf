---
title: "13. Structs, Unions & Enums"
order: 13
readTime: "10 min"
level: "Intermediate"
---

# Structs, Unions & Enums

Why can a `struct` containing a `char` (`1 byte`) and an `int` (`4 bytes`) take **8 bytes** in memory instead of 5—and how do you pass big structs into functions without wasting time copying them?

## The Mental Model: Custom Record Blueprints & Shared Memory Slots

A `struct` bundles related fields together (and the compiler pads fields to word boundaries for fast CPU reads—that's why `1 + 4` pads to `8` bytes!). An `enum` replaces magic numbers with readable names, and a `union` overlays multiple types onto the **exact same memory bytes**.

## Defining `struct` With `typedef` and `.` vs. `->`

```c
#include <stdio.h>

typedef struct {
    char name[32];
    int chapters;
    double progress;
} Book;

void print_book(const Book *b) {  // pass pointer -> zero copying!
    // `b->chapters` is shorthand for `(*b).chapters`
    printf("%s (%d ch, %.0f%%)\n", b->name, b->chapters, b->progress);
}

int main(void) {
    Book py = {"Python", 12, 75.0};
    print_book(&py);
    return 0;
}
```

## `enum` and `union`

```c
typedef enum {
    STATUS_OK = 0,
    STATUS_NOT_FOUND = 1,
    STATUS_ERROR = 2
} Status;

typedef union {
    int i;
    float f;
} NumberSlot;  // stores EITHER i OR f at the same time (4 bytes total!)
```

## Watch Out: Comparing Structs With `memcmp`

Never compare two structs byte-for-byte with `memcmp(&a, &b, sizeof(Book))`! Padding bytes between fields contain uninitialized garbage—compare fields explicitly instead.

## Practice

1. Define a `Point` struct (`double x, y;`) and write `double distance(const Point *a, const Point *b)`.
2. Create an `enum Level { LEVEL_BEGINNER, LEVEL_INTERMEDIATE, LEVEL_ADVANCED }` and map it to strings in a helper function.
3. Measure `sizeof(struct { char a; int b; char c; })` vs `sizeof(struct { int b; char a; char c; })` to see struct padding in action!
