---
title: "11. Modern File I/O (NIO.2) & Optional"
order: 11
readTime: "10 min"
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

## Practice

1. Write a log scanner using `Files.lines(Path.of(...))` inside `try-with-resources` that prints lines matching `"WARN"` or `"ERROR"`.
2. Write `Optional<Book> findBySlug(List<Book> books, String slug)` and chain `.map(Book::title).orElse("Missing")`.
3. Verify the difference between `.orElse(expensiveCall())` and `.orElseGet(() -> expensiveCall())` when the `Optional` is non-empty.
