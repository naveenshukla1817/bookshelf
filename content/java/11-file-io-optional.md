---
title: "23. Modern File I/O (NIO.2) & Optional"
order: 23
readTime: "3 min"
level: "Advanced"
---

# Modern File I/O (NIO.2) & Optional

Why is `Optional.get()` almost as dangerous as a raw `null` pointer—and how does Java's modern `Files` API let you read, stream, and write files in a single readable line?

## The Mental Model: Safe Paths & Explicit "Maybe Empty" Return Values

`java.nio.file` (`Path` and `Files`) replaces clunky legacy `File` + `FileInputStream` boilerplate with clean UTF-8-by-default methods. Meanwhile, `Optional<T>` forces callers to acknowledge when a lookup might return nothing—eliminating surprise `NullPointerException` crashes.

## Reading & Streaming Files With `Path` and `Files`

```java
import java.io.IOException;
import java.nio.file.*;
import java.util.stream.Stream;

Path logPath = Path.of("data", "notes.txt");
Files.createDirectories(logPath.getParent());
Files.writeString(logPath, "Java NIO.2\nError: disk full\nDone\n");

// Stream huge files lazily inside try-with-resources so the OS file closes!
try (Stream<String> lines = Files.lines(logPath)) {
    long errorCount = lines.filter(line -> line.contains("Error")).count();
    System.out.println("Errors: " + errorCount);
}
```

## Expressive Null Safety With `Optional<T>`

```java
import java.util.Optional;

public static Optional<String> findTag(String book) {
    return "python".equalsIgnoreCase(book)
        ? Optional.of("PY")
        : Optional.empty();
}

String label = findTag("rust")
    .map(tag -> "[" + tag + "]")
    .orElse("[UNKNOWN]");
```

- Use `orElseGet(() -> computeDefault())` when creating the fallback is expensive (`orElse(...)` **always evaluates** its argument even when the `Optional` is full!).
- Use `Optional` only as a **method return type**—not for class fields or method parameters.

## Watch Out: Calling `.get()` Without `.isPresent()` & Unclosed `Files.lines()`

1. Calling `opt.get()` on an empty `Optional` throws `NoSuchElementException`. Prefer `.orElse()`, `.orElseThrow(...)`, `.map()`, or `.ifPresent()`.
2. `Files.lines(path)` holds an open OS file handle—**always** wrap it in `try (var lines = Files.lines(path))`.

## Key Takeaways

- `Path` and `Files` (`java.nio.file`) provide UTF-8-by-default file operations and lazy streaming via `Files.lines(path)`.
- Always wrap `Files.lines(path)` in `try-with-resources` so the underlying OS file descriptor closes reliably.
- `Optional<T>` models potentially absent **method return values** explicitly, replacing fragile `null` checks with `.map()`, `.orElse()`, and `.orElseGet()`.
- Prefer `.orElseGet(supplier)` over `.orElse(value)` when the fallback is expensive, and avoid calling raw `.get()` without checking presence.

## Related Chapters

- [14. Exceptions](/book/java/07-exceptions)
- [20. Lambdas & Streams](/book/java/10-streams-lambdas)
- [27. JDBC, HttpClient & JSON](/book/java/jdbc-http-json)

## Practice

1. Write a log scanner using `Files.lines(Path.of(...))` inside `try-with-resources` that prints lines matching `"WARN"` or `"ERROR"`.
2. Write `Optional<Book> findBySlug(List<Book> books, String slug)` and chain `.map(Book::title).orElse("Missing")`.
3. Verify the difference between `.orElse(expensiveCall())` and `.orElseGet(() -> expensiveCall())` when the `Optional` is non-empty.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Wrap `Files.lines` in `try` so the stream closes automatically after filtering:

```java
Path log = Path.of("app.log");
try (Stream<String> lines = Files.lines(log)) {
    lines.filter(l -> l.contains("WARN") || l.contains("ERROR"))
         .forEach(System.out::println);
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Stream the list, filter by slug, return `.findFirst()`, and transform the `Optional`:

```java
public static Optional<Book> findBySlug(List<Book> books, String slug) {
    return books.stream()
        .filter(b -> b.slug().equals(slug))
        .findFirst();
}

String title = findBySlug(books, "java-basics")
    .map(Book::title)
    .orElse("Missing");
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
static String expensiveCall() {
    System.out.println("Computing fallback!");
    return "Default";
}

Optional<String> present = Optional.of("Found");
present.orElse(expensiveCall());              // PRINTS "Computing fallback!" eagerly!
present.orElseGet(() -> expensiveCall());     // Does NOT print (lazy supplier skipped!)
```

`.orElse(...)` evaluates its argument *before* checking whether the `Optional` is empty, whereas `.orElseGet(...)` invokes the lambda only if empty.

</details>
