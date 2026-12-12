---
title: "14. Exceptions"
order: 14
readTime: "4 min"
level: "Intermediate"
---

# Exceptions

Why does Java force you to handle `IOException` at compile time, yet let `NullPointerException` slip through without a single compiler complaint—and how does `try-with-resources` prevent leaked files forever?

## The Mental Model: Recoverable External Failures vs. Programmer Bugs

- **Checked exceptions** (`IOException`, `SQLException`, subclasses of `Exception` except `RuntimeException`) represent external conditions a caller can reasonably recover from—so the compiler enforces `try/catch` or `throws`.
- **Unchecked exceptions** (`IllegalArgumentException`, `NullPointerException`, subclasses of `RuntimeException`) usually indicate programming bugs or bad arguments.

```diagram
{
  "type": "tree",
  "title": "Throwable: Checked vs. Unchecked Exceptions",
  "caption": "Error and RuntimeException (plus subclasses) are unchecked. Other Exception subclasses are checked at compile time.",
  "nodes": [
    { "id": "t", "label": "Throwable", "x": 280, "y": 32, "tone": "default" },
    { "id": "err", "label": "Error", "sub": "JVM fatal", "x": 120, "y": 112, "tone": "rose" },
    { "id": "exc", "label": "Exception", "sub": "Checked", "x": 410, "y": 112, "tone": "amber" },
    { "id": "io", "label": "IOException", "sub": "Checked", "x": 270, "y": 196, "tone": "amber" },
    { "id": "rt", "label": "RuntimeException", "sub": "Unchecked", "x": 490, "y": 196, "tone": "emerald" },
    { "id": "npe", "label": "NullPointerEx", "x": 360, "y": 274, "tone": "emerald" },
    { "id": "iae", "label": "IllegalArgEx", "x": 530, "y": 274, "tone": "emerald" }
  ],
  "edges": [
    { "from": "err", "to": "t", "directed": true },
    { "from": "exc", "to": "t", "directed": true },
    { "from": "io", "to": "exc", "directed": true, "tone": "amber" },
    { "from": "rt", "to": "exc", "directed": true },
    { "from": "npe", "to": "rt", "directed": true },
    { "from": "iae", "to": "rt", "directed": true }
  ]
}
```

## Clean Resource Cleanup With `try-with-resources`

Any class implementing `AutoCloseable` closes automatically—even if an exception occurs mid-block!

```java
import java.io.*;
import java.nio.file.*;

public class ReaderDemo {
    public static String firstLine(Path path) throws IOException {
        try (BufferedReader reader = Files.newBufferedReader(path)) {
            return reader.readLine();
        }  // reader.close() runs automatically right here!
    }
}
```

## Custom Exceptions & Context Preservation

```java
public class BookNotFoundException extends RuntimeException {
    public BookNotFoundException(String slug, Throwable cause) {
        super("Book not found: " + slug, cause);  // preserves original root cause!
    }
}
```

## Watch Out: Swallowing Exceptions & Catching `Throwable`

Never write `catch (Exception e) {}` or `e.printStackTrace()` silently and return `null`. Log or wrap with context (`throw new AppException("...", e)`), and never catch `Error` (`OutOfMemoryError`).

## Key Takeaways

- **Checked exceptions** force callers to handle recoverable external failures (`IOException`, `SQLException`), while **unchecked** `RuntimeException` subclasses signal invalid inputs or logic bugs.
- Always wrap `AutoCloseable` resources (streams, readers, DB connections) in `try-with-resources` so they close deterministically even when exceptions fire.
- Preserve the original `Throwable cause` when wrapping exceptions into domain-specific types (`super(msg, cause)`).
- Never catch `Error` or silently swallow exceptions inside an empty `catch` block.

## Related Chapters

- [15. Exceptions Basics & Logging](/book/java/exceptions-basics-logging)
- [23. Modern File I/O (NIO.2) & Optional](/book/java/11-file-io-optional)
- [06. Error Handling & Envelopes (REST APIs)](/book/rest-apis/06-error-handling-envelopes)

## Practice

1. Write a method reading the first 3 lines of a file using `try-with-resources` and handling `IOException` cleanly.
2. Create an unchecked `InvalidRatingException` thrown when a book rating is outside `1..5`.
3. Explain in two sentences why `try-with-resources` beats manual `finally { stream.close(); }`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use `Files.newBufferedReader(path)` inside `try (...)` and loop up to 3 lines:

```java
public static List<String> firstThreeLines(Path path) throws IOException {
    List<String> lines = new ArrayList<>();
    try (BufferedReader reader = Files.newBufferedReader(path)) {
        for (int i = 0; i < 3; i++) {
            String line = reader.readLine();
            if (line == null) break;
            lines.add(line);
        }
    }
    return lines;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Extend `RuntimeException` so the exception is unchecked:

```java
public class InvalidRatingException extends RuntimeException {
    public InvalidRatingException(int rating) {
        super("Rating must be between 1 and 5, got: " + rating);
    }
}

public static void validateRating(int rating) {
    if (rating < 1 || rating > 5) throw new InvalidRatingException(rating);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`try-with-resources` eliminates boilerplate `null` checks in `finally` and guarantees every declared resource is closed in reverse order. Crucially, if both the `try` body and `.close()` throw exceptions, `try-with-resources` preserves the primary `try` exception and attaches the close failure via `addSuppressed(...)` instead of masking the real root error.

</details>
