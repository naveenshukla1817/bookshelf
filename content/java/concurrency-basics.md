---
title: "24. Concurrency Basics"
order: 24
readTime: "5 min"
level: "Advanced"
---

# Concurrency Basics

Why can a `boolean stop = false` flag set by one thread stay invisible forever to another thread—and what happens when you call `thread.run()` instead of `thread.start()`?

## The Mental Model: Threads, Shared Heap & Visibility

Each Java **thread** gets its own private **call stack**, while all threads share the same **heap**. Creating a task with `Runnable` and launching it via `Thread.start()` lets the OS/JVM schedule both threads concurrently:

```java
Runnable task = () -> System.out.println("Running on: " + Thread.currentThread().getName());

Thread worker = new Thread(task, "worker-1");
worker.start(); // Spawns a new OS thread! (Calling worker.run() runs synchronously on main)
worker.join();  // Wait for worker-1 to finish
```

```diagram
{
  "type": "graph",
  "title": "Java Thread Lifecycle States",
  "caption": "Calling start() moves a thread from NEW to RUNNABLE; locks or sleep/join pause it until notified, and returning from run() ends in TERMINATED.",
  "nodes": [
    { "id": "new", "label": "NEW", "sub": "new Thread()", "x": 95, "y": 110, "tone": "default" },
    { "id": "runnable", "label": "RUNNABLE", "sub": "ready / running", "x": 255, "y": 110, "tone": "emerald" },
    { "id": "blocked", "label": "BLOCKED", "sub": "waiting lock", "x": 435, "y": 44, "tone": "rose" },
    { "id": "waiting", "label": "WAITING", "sub": "join() / sleep()", "x": 435, "y": 176, "tone": "amber" },
    { "id": "term", "label": "TERMINATED", "sub": "run() exits", "x": 605, "y": 110, "tone": "accent" }
  ],
  "edges": [
    { "from": "new", "to": "runnable", "label": "start", "directed": true },
    { "from": "runnable", "to": "blocked", "label": "lock", "directed": true, "tone": "amber" },
    { "from": "blocked", "to": "runnable", "directed": true, "tone": "accent" },
    { "from": "runnable", "to": "waiting", "label": "wait", "directed": true, "tone": "amber" },
    { "from": "waiting", "to": "runnable", "directed": true, "tone": "accent" },
    { "from": "runnable", "to": "term", "label": "done", "directed": true }
  ]
}
```

## Race Conditions, `synchronized` & `volatile`

CPU cores cache variables in registers/L1 cache. Without synchronization, two problems strike:
1. **Visibility bug**: Thread A writes `running = false`, but Thread B keeps reading a stale cached `true`. Adding **`volatile`** forces every read/write straight to main memory.
2. **Atomicity race**: `balance += 10` is read-modify-write; `volatile` does **not** make compound updates atomic! Use **`synchronized`** (intrinsic monitor lock) or **`ReentrantLock`** for mutual exclusion:

```java
public class SafeCounter {
    private int count = 0;

    public synchronized void increment() {
        count++; // Only one thread executes this block on `this` at a time
    }

    public synchronized int get() {
        return count;
    }
}
```

## `ReentrantLock` for Timed or Interruptible Locks

When you need `tryLock(timeout)` (to avoid deadlocks) or fairness guarantees, `java.util.concurrent.locks.ReentrantLock` beats `synchronized`—always unlock inside `finally`:

```java
import java.util.concurrent.locks.*;

public class BankVault {
    private final Lock lock = new ReentrantLock();
    private double balance = 100.0;

    public void deposit(double amount) {
        lock.lock();
        try {
            balance += amount;
        } finally {
            lock.unlock(); // Guaranteed even if an exception occurs!
        }
    }
}
```

## Watch Out: Calling `.run()`, Deadlocks & Missing `unlock()`

1. Calling `worker.run()` directly runs on the current thread—never a new thread. Always call `worker.start()`.
2. If Thread 1 holds Lock A waiting for Lock B, while Thread 2 holds Lock B waiting for Lock A, both freeze forever (**deadlock**). Always acquire multiple locks in a consistent global order!

## Key Takeaways

- Each thread has a private **stack** while all threads share the **heap**; always call `thread.start()` (never `thread.run()`) to launch concurrent execution.
- `volatile` guarantees cross-thread **visibility** for flags, but does **not** make compound read-modify-write updates (`count++`) atomic.
- Use `synchronized` or `ReentrantLock` (with `try { ... } finally { lock.unlock(); }`) for mutual exclusion on shared mutable state.
- Prevent deadlocks by acquiring multiple locks in a consistent global order or using timed `tryLock(...)`.

## Related Chapters

- [25. Concurrency, Executors & Unit Testing](/book/java/12-concurrency-testing)
- [29. JVM Internals & Modern Java](/book/java/jvm-internals-modern-java)
- [16. Transactions & ACID (SQL)](/book/sql/16-transactions-acid)

## Practice

1. Launch two `Thread` instances sharing a `SafeCounter` that each increment `10_000` times, call `.join()` on both, and verify the final total is `20_000`.
2. Demonstrate why a non-`volatile` flag can stall a background loop vs. fixing it with `volatile boolean stopRequested`.
3. Rewrite `SafeCounter` using `ReentrantLock` with `try { ... } finally { lock.unlock(); }`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```java
SafeCounter counter = new SafeCounter();
Runnable job = () -> {
    for (int i = 0; i < 10_000; i++) counter.increment();
};
Thread t1 = new Thread(job);
Thread t2 = new Thread(job);
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(counter.get()); // Always 20000
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Without `volatile`, the JIT compiler can hoist `while (!stopRequested) {}` into an infinite loop reading a CPU register cache. Marking the field `volatile` establishes a happens-before memory barrier so writes from `main` become immediately visible to the worker:

```java
private static volatile boolean stopRequested = false;

// Worker reads main memory on every loop check:
Thread worker = new Thread(() -> {
    while (!stopRequested) { /* work */ }
});
worker.start();
Thread.sleep(50);
stopRequested = true; // Worker exits cleanly
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
import java.util.concurrent.locks.*;

public class SafeCounter {
    private final Lock lock = new ReentrantLock();
    private int count = 0;

    public void increment() {
        lock.lock();
        try {
            count++;
        } finally {
            lock.unlock();
        }
    }

    public int get() {
        lock.lock();
        try {
            return count;
        } finally {
            lock.unlock();
        }
    }
}
```

</details>
