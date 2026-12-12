---
title: "25. Systems Programming Intro"
order: 25
readTime: "5 min"
level: "Advanced"
---

# Systems Programming Intro

How does a Unix shell run `ls` as a separate process, stop a runaway loop on `Ctrl+C`, and let a web server handle 100 clients simultaneously?

## The Mental Model: Processes, Signals, and Threads

At the OS level (POSIX/Linux), a **process** has its own isolated memory space, created via `fork()`. A **signal** (`SIGINT`, `SIGTERM`) is an asynchronous software interrupt delivered to a process. Inside a single process, **threads** (`pthread`) share the same heap memory so they can cooperate fast—requiring **mutexes** to prevent data races.

## Processes: `fork()` and `wait()`

`fork()` clones the current process: it returns `0` to the **child** and the child's PID to the **parent**.

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        printf("Child PID=%d running\n", getpid());
        return 42;
    } else if (pid > 0) {
        int status = 0;
        waitpid(pid, &status, 0);  // reap child to prevent zombie process!
        if (WIFEXITED(status))
            printf("Child exited with %d\n", WEXITSTATUS(status));
    }
    return 0;
}
```

## Signals With `sigaction()`

Prefer `sigaction` over legacy `signal()` for portable, reliable signal handling. Keep handlers minimal—only set a `volatile sig_atomic_t` flag!

```c
#include <signal.h>
#include <stdatomic.h>

static volatile sig_atomic_t stop_requested = 0;

void handle_sigint(int sig) {
    (void)sig;
    stop_requested = 1;  // async-signal-safe!
}
```

## Multithreading With POSIX Threads (`pthread`)

Link with `-pthread`. Protect shared variables with `pthread_mutex_t` so two threads never corrupt a counter concurrently:

```c
#include <stdio.h>
#include <pthread.h>

static long counter = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

void *worker(void *arg) {
    (void)arg;
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&lock);
        counter++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}
```

## Watch Out: Calling `printf` Inside a Signal Handler

`printf`, `malloc`, and `free` hold internal locks and are **not async-signal-safe**. Calling `printf` inside a signal handler while `main()` is mid-`printf` can deadlock your entire process. Always set a `volatile sig_atomic_t` flag and print from the main loop!

## Key Takeaways

- POSIX `fork()` duplicates the current process (returning `0` to the child and child PID to the parent); always reap children with `waitpid()` to avoid zombie processes.
- Prefer `sigaction()` over `signal()`, and only touch `volatile sig_atomic_t` flags inside signal handlers—never call `printf` or `malloc` inside a handler.
- POSIX threads (`pthread`, linked with `-pthread`) share process heap memory, allowing fast concurrency at the cost of data races.
- Protect shared mutable state across threads with `pthread_mutex_lock` / `pthread_mutex_unlock`.

## Related Chapters

- [Command-Line Args & Program Environment](/book/c/cli-args-environment)
- [Capstone: Student Record Manager](/book/c/capstone-student-records)
- [Processes, Signals & Jobs (Linux)](/book/linux/09-processes-signals-jobs)

## Practice

1. Use `fork()` and `waitpid()` to launch two child processes that print their PIDs and return distinct exit codes.
2. Register a `sigaction` handler for `SIGINT` that exits a `while (!stop_requested)` loop cleanly when you press `Ctrl+C`.
3. Spawn 4 threads incrementing a shared counter 100,000 times each: run once without a mutex (observe the race condition) and once with `pthread_mutex_lock`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Fork two children in a loop (making sure each child calls `_exit` or `return` so it doesn't continue the loop!), then `waitpid` each child PID in the parent:

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    pid_t pids[2];
    for (int i = 0; i < 2; i++) {
        pids[i] = fork();
        if (pids[i] == 0) {
            printf("Child %d PID=%d\n", i, getpid());
            return 10 + i;
        }
    }
    for (int i = 0; i < 2; i++) {
        int status = 0;
        waitpid(pids[i], &status, 0);
        if (WIFEXITED(status))
            printf("Child %d exited with %d\n", i, WEXITSTATUS(status));
    }
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t stop_requested = 0;

void on_sigint(int sig) {
    (void)sig;
    stop_requested = 1;
}

int main(void) {
    struct sigaction sa = {0};
    sa.sa_handler = on_sigint;
    sigaction(SIGINT, &sa, NULL);

    puts("Running... press Ctrl+C to stop.");
    while (!stop_requested) {
        pause();
    }
    puts("Graceful shutdown complete.");
    return 0;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Without a mutex, `counter++` (read-modify-write) interleaves across threads, yielding a random total below `400000` (e.g. `237814`). Wrapping `counter++` with `pthread_mutex_lock(&lock)` / `pthread_mutex_unlock(&lock)` serializes updates and reliably produces `400000` when compiled with `gcc -pthread`.

</details>
