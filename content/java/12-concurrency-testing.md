---
title: "25. Concurrency, Executors & Unit Testing"
order: 25
readTime: "4 min"
level: "Advanced"
---

# Concurrency, Executors & Unit Testing

Why does `count++` across two Java threads produce `17432` instead of `20000`—and how do thread pools, `CompletableFuture`, and JUnit 5 tests make backend Java rock-solid?

## The Mental Model: Shared Memory Races & Managed Thread Pools

`count++` is actually **three** CPU steps (read → add 1 → write), so two threads interleave and overwrite each other! Fix races with immutability (`record`), `AtomicInteger`, or `ConcurrentHashMap`—and manage threads cleanly with `ExecutorService` and `CompletableFuture`.

## Thread Pools & `CompletableFuture`

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

// Thread-safe counter without manual synchronized blocks:
AtomicInteger completed = new AtomicInteger(0);
completed.incrementAndGet();

// Managed thread pool (AutoCloseable in Java 19+!)
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> sumTask = pool.submit(() -> 21 * 2);
    System.out.println("Result: " + sumTask.get());
}

// Non-blocking async pipeline:
CompletableFuture<String> userF = CompletableFuture.supplyAsync(() -> "Asha");
CompletableFuture<Integer> scoreF = CompletableFuture.supplyAsync(() -> 98);

String report = userF
    .thenCombine(scoreF, (name, score) -> name + " scored " + score)
    .join();
```

On Java 21+, `Executors.newVirtualThreadPerTaskExecutor()` lets you run **tens of thousands** of concurrent I/O tasks with lightweight virtual threads!

## Automated Unit Testing With JUnit 5

```java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class BankAccountTest {
    @Test
    void depositIncreasesBalance() {
        var acc = new BankAccount("Asha", 100.0);
        acc.deposit(50.0);
        assertEquals(150.0, acc.getBalance(), 0.001);
    }

    @Test
    void negativeInitialBalanceThrows() {
        assertThrows(IllegalArgumentException.class, () -> new BankAccount("Asha", -10.0));
    }
}
```

## Watch Out: Calling `new Thread(...)` Inside Loops & Ignoring InterruptedException

Spawning thousands of raw OS `new Thread(...)` instances crashes servers with `OutOfMemoryError`. Always use an `ExecutorService` (or Virtual Threads in Java 21+), and never swallow `InterruptedException` silently—restore the interrupt flag (`Thread.currentThread().interrupt()`).

## Key Takeaways

- Unsynchronized compound operations like `count++` (read-modify-write) cause lost updates across threads; use `AtomicInteger`, locks, or immutable objects.
- Manage worker threads with `ExecutorService` (or Java 21+ `newVirtualThreadPerTaskExecutor()`) instead of spawning raw `new Thread(...)` instances in loops.
- `CompletableFuture` composes asynchronous tasks cleanly with `.thenCombine()`, `.thenApply()`, and `.exceptionally()`.
- Automated JUnit 5 `@Test` methods verify normal paths, edge cases, and expected exceptions (`assertThrows`) quickly and repeatably.

## Related Chapters

- [24. Concurrency Basics](/book/java/concurrency-basics)
- [26. Build & Testing: Maven, JUnit & Mockito](/book/java/build-testing-junit-mockito)
- [29. JVM Internals & Modern Java](/book/java/jvm-internals-modern-java)

## Practice

1. Reproduce a race condition with two threads incrementing a plain `int[1]` 10,000 times, then fix it using `AtomicInteger`.
2. Combine two `CompletableFuture.supplyAsync` tasks using `.thenCombine(...)` and `.exceptionally(...)`.
3. Write 3 JUnit 5 `@Test` cases covering normal, boundary (`0`), and invalid inputs for a discount calculator.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Two threads updating `int[1]` lose updates, whereas `AtomicInteger.incrementAndGet()` uses atomic CPU CAS instructions:

```java
AtomicInteger safe = new AtomicInteger(0);
Thread t1 = new Thread(() -> { for (int i = 0; i < 10_000; i++) safe.incrementAndGet(); });
Thread t2 = new Thread(() -> { for (int i = 0; i < 10_000; i++) safe.incrementAndGet(); });
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(safe.get()); // Always 20000
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Attach `.exceptionally(...)` so failures degrade gracefully instead of throwing `CompletionException` on `.join()`:

```java
CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> 100);
CompletableFuture<Integer> tax = CompletableFuture.supplyAsync(() -> 15);

int total = price.thenCombine(tax, Integer::sum)
    .exceptionally(ex -> 0)
    .join(); // 115
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
class DiscountTest {
    @Test void appliesStandardDiscount() {
        assertEquals(80.0, Discount.apply(100.0, 20), 0.001);
    }
    @Test void zeroPercentLeavesPriceUnchanged() {
        assertEquals(100.0, Discount.apply(100.0, 0), 0.001);
    }
    @Test void negativeDiscountThrows() {
        assertThrows(IllegalArgumentException.class, () -> Discount.apply(100.0, -5));
    }
}
```

</details>
