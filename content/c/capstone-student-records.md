---
title: "26. Capstone: Student Record Manager"
order: 26
readTime: "5 min"
level: "Advanced"
---

# Capstone: Student Record Manager

How do structs, dynamic memory, linked lists, file persistence, and `Makefile` builds snap together into a real, leak-free C command-line application?

## The Mental Model: Clean Architecture Across Modules

Real C programs separate **data models + storage** from **CLI interaction** and automate compilation with a `Makefile`. Below, we combine:
1. A `Student` struct stored inside a dynamically allocated **singly linked list**.
2. **Binary persistence** (`students.dat`) for fast save/load plus **CSV export** (`students.csv`) for human inspection.
3. Strict memory cleanup (`free_list`) so `valgrind` reports zero leaks.

## Core Data Model & Linked List (`student.h` / `student.c`)

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct Student {
    int id;
    char name[64];
    double gpa;
    struct Student *next;
} Student;

Student *add_student(Student *head, int id, const char *name, double gpa) {
    Student *node = malloc(sizeof(Student));
    if (!node) return head;
    node->id = id;
    snprintf(node->name, sizeof(node->name), "%s", name);
    node->gpa = gpa;
    node->next = head;
    return node;
}

void free_list(Student *head) {
    while (head) {
        Student *next = head->next;
        free(head);
        head = next;
    }
}
```

## Binary Save & Text CSV Export

Notice we serialize only the data fields (`id`, `name`, `gpa`)—never the `next` pointer address, which becomes meaningless once the process exits!

```c
void save_binary(const Student *head, const char *path) {
    FILE *fp = fopen(path, "wb");
    if (!fp) { perror("save_binary"); return; }
    for (const Student *cur = head; cur; cur = cur->next) {
        fwrite(&cur->id, sizeof(cur->id), 1, fp);
        fwrite(cur->name, sizeof(cur->name), 1, fp);
        fwrite(&cur->gpa, sizeof(cur->gpa), 1, fp);
    }
    fclose(fp);
}

void export_csv(const Student *head, const char *path) {
    FILE *fp = fopen(path, "w");
    if (!fp) { perror("export_csv"); return; }
    fprintf(fp, "id,name,gpa\n");
    for (const Student *cur = head; cur; cur = cur->next)
        fprintf(fp, "%d,%s,%.2f\n", cur->id, cur->name, cur->gpa);
    fclose(fp);
}
```

## Project `Makefile`

```makefile
CC     := gcc
CFLAGS := -Wall -Wextra -std=c17 -g -fsanitize=address,undefined
OBJS   := main.o student.o

records: $(OBJS)
	$(CC) $(CFLAGS) $^ -o $@

%.o: %.c student.h
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(OBJS) records students.dat students.csv
```

## Watch Out: Saving Pointers Directly to Disk

Never run `fwrite(node, sizeof(Student), 1, fp)` when a struct contains a `next` pointer! Reloading that raw pointer address in a future run causes an immediate segfault. Always serialize fields individually (or zero `next` and rebuild links on load).

## Key Takeaways

- Real C applications separate data modeling/persistence (`student.h`, `student.c`), CLI orchestration (`main.c`), and automated builds (`Makefile`).
- Never serialize structs containing raw pointers (`next`) directly with `fwrite`—write fields individually and rebuild links when loading.
- Always pair binary persistence (`.dat`) with explicit `free_list()` cleanup and AddressSanitizer/`valgrind` verification.
- Using `Student **head` lets insert/delete helpers update the caller's list head cleanly, including deleting the first node.

## Related Chapters

- [Linked Lists, Debugging & Build Tools](/book/c/12-data-structures-debugging)
- [Advanced File I/O](/book/c/advanced-file-io)
- [Libraries & Build Flags](/book/c/libraries-build-flags)

## Practice

1. Split the code above into `student.h`, `student.c`, and `main.c`, adding `load_binary()` and `find_by_id()`.
2. Add a `delete_by_id(Student **head, int id)` function that unlinks and frees a matching node cleanly.
3. Build with `make`, insert 5 students, export CSV, reload from `students.dat`, and verify zero memory leaks under AddressSanitizer or `valgrind`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Read fixed-order fields back until `fread(&id, ...)` returns `0` and push each reconstructed record onto the list:

```c
const Student *find_by_id(const Student *head, int id) {
    for (const Student *cur = head; cur; cur = cur->next) {
        if (cur->id == id) return cur;
    }
    return NULL;
}

Student *load_binary(const char *path) {
    FILE *fp = fopen(path, "rb");
    if (!fp) return NULL;
    Student *head = NULL;
    int id;
    char name[64];
    double gpa;
    while (fread(&id, sizeof(id), 1, fp) == 1 &&
           fread(name, sizeof(name), 1, fp) == 1 &&
           fread(&gpa, sizeof(gpa), 1, fp) == 1) {
        head = add_student(head, id, name, gpa);
    }
    fclose(fp);
    return head;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Using a double pointer `Student **cur = head` handles deleting either the head node or any interior node without a special-case branch:

```c
#include <stdbool.h>

bool delete_by_id(Student **head, int id) {
    Student **cur = head;
    while (*cur) {
        if ((*cur)->id == id) {
            Student *victim = *cur;
            *cur = victim->next;
            free(victim);
            return true;
        }
        cur = &(*cur)->next;
    }
    return false;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Run `make`, run `./records`, call `free_list(head)` before exiting `main()`, and inspect stdout/stderr. Because `Makefile` compiles with `-fsanitize=address,undefined`, LeakSanitizer runs automatically on process exit and exits with status `0` and zero leak reports when every node is freed and every `FILE *` is closed.

</details>
