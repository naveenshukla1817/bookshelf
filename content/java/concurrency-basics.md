---
title: "24. Concurrency Basics"
order: 24
readTime: "11 min"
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

## Practice

1. Launch two `Thread` instances sharing a `SafeCounter` that each increment `10_000` times, call `.join()` on both, and verify the final total is `20_000`.
2. Demonstrate why a non-`volatile` flag can stall a background loop vs. fixing it with `volatile boolean stopRequested`.
3. Rewrite `SafeCounter` using `ReentrantLock` with `try { ... } finally { lock.unlock(); }`.
