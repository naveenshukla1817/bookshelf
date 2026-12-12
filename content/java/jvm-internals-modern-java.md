---
title: "29. JVM Internals & Modern Java (21–25)"
order: 29
readTime: "5 min"
level: "Advanced"
---

# JVM Internals & Modern Java (21–25)

How can Java 21+ handle a **million** concurrent blocking HTTP calls without running out of RAM—and how does the JVM decide when an object on the heap is dead?

## The Mental Model: Stack, Heap & Generational GC

When your code runs inside the JVM, memory splits cleanly into two regions:
- **Thread Stack**: Stores method frames, primitive local variables, and object *references*. Fast, LIFO, and automatically popped when a method returns.
- **Heap**: Stores all objects and arrays (`new ...`). Managed by a **Garbage Collector (GC)** like **G1GC** or **ZGC**.

Because most objects die young (temporary strings, stream intermediates), the GC divides the heap into **Young** and **Old** generations—tracing live references from **GC Roots** (active stack variables, static fields) and reclaiming unreachable objects without manual `free()`.

## Virtual Threads (`Thread.ofVirtual()`)

Traditional **platform threads** wrap 1:1 OS threads (~1 MB stack each), capping servers at a few thousand concurrent threads. **Virtual threads** (Java 21+) are lightweight JVM-managed threads mounted onto a small carrier pool—when a virtual thread blocks on I/O, the JVM unmounts it in nanoseconds!

```diagram
{
  "type": "flow",
  "title": "Virtual Threads vs. Platform Carrier Threads",
  "caption": "Virtual threads share a small pool of OS carrier threads and unmount automatically whenever they block on I/O.",
  "nodes": [
    { "id": "vt", "label": "10,000 Virtual", "sub": "Thread.ofVirtual()", "tone": "accent" },
    { "id": "mount", "label": "Mount Carrier", "sub": "ForkJoinPool OS", "tone": "emerald" },
    { "id": "io", "label": "Blocking I/O", "sub": "Unmounts stack!", "tone": "amber" },
    { "id": "resume", "label": "Resume Task", "sub": "Remounts on free", "tone": "emerald" }
  ],
  "edges": ["schedule", "yields", "I/O ready"]
}
```

```java
import java.util.concurrent.Executors;

try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        int id = i;
        executor.submit(() -> {
            Thread.sleep(100); // Unmounts cleanly; doesn't block OS carrier!
            return id;
        });
    }
} // Automatically waits for all 10,000 tasks
```

## Record Patterns & Exhaustive `sealed` Switches

Java 21–25 pairs `sealed` hierarchies, `record` deconstruction (**Record Patterns**), and exhaustive `switch` expressions for crisp algebraic data modeling:

```java
sealed interface Event permits Login, Purchase {}
record Login(String user) implements Event {}
record Purchase(String user, double amount) implements Event {}

static String audit(Event event) {
    return switch (event) {
        case Login(var u) -> u + " signed in";
        case Purchase(var u, var amt) when amt > 500 -> "VIP purchase by " + u;
        case Purchase(var u, var amt) -> u + " spent $" + amt;
        // No `default` needed—compiler proves all sealed subtypes are covered!
    };
}
```

## Watch Out: Pinning Virtual Threads & Pooling Virtual Threads

1. Never **pool** virtual threads (`Executors.newFixedThreadPool`)—they are cheap and disposable, so spawn one per task!
2. On Java 21, holding a `synchronized` lock across blocking I/O *pins* the virtual thread to its OS carrier thread (fixed in Java 24 via JEP 491); prefer `ReentrantLock` around blocking I/O on Java 21.

## Key Takeaways

- The JVM allocates method frames and references on **thread stacks**, while objects live on the **heap** managed by generational collectors like G1GC and ZGC.
- **Virtual threads** (Java 21+) unmount cleanly from OS carrier threads during blocking I/O, enabling massive concurrency without pooling them.
- On Java 21, prefer `ReentrantLock` over `synchronized` around blocking I/O to prevent carrier-thread pinning (resolved in Java 24 via JEP 491).
- Pairing `sealed` hierarchies with **record patterns** and guarded `switch` expressions provides exhaustive, compiler-checked data dispatch.

## Related Chapters

- [24. Concurrency Basics](/book/java/concurrency-basics)
- [25. Concurrency, Executors & Unit Testing](/book/java/12-concurrency-testing)
- [13. Inheritance in Depth](/book/java/inheritance-in-depth)

## Practice

1. Spawn 50,000 virtual threads with `Executors.newVirtualThreadPerTaskExecutor()` sleeping 50 ms each and measure total wall-clock time.
2. Refactor a `sealed interface Shape permits Circle, Rect` `if/else` chain into an exhaustive `switch` using record patterns.
3. Run a small program with `-Xlog:gc` on the command line to observe Young GC activity in real time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Because virtual threads unmount during `Thread.sleep(50)`, all 50,000 finish in well under a second:

```java
long start = System.currentTimeMillis();
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 50_000; i++) {
        exec.submit(() -> {
            Thread.sleep(50);
            return null;
        });
    }
} // waits for all tasks
System.out.println("Elapsed ms: " + (System.currentTimeMillis() - start));
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Deconstruct each record component directly inside `case`:

```java
sealed interface Shape permits Circle, Rect {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}

static double area(Shape s) {
    return switch (s) {
        case Circle(var r) -> Math.PI * r * r;
        case Rect(var w, var h) -> w * h;
    };
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Allocate short-lived objects in a loop and pass `-Xlog:gc` to `java`:

```bash
java -Xlog:gc AllocDemo.java
```

You will see `[gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause)` lines showing Eden/Young space reclaiming dead temporary objects in milliseconds.

</details>
