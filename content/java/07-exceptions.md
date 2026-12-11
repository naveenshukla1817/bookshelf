---
title: "14. Exceptions"
order: 14
readTime: "10 min"
level: "Intermediate"
---

# Exceptions

Why does Java force you to handle `IOException` at compile time, yet let `NullPointerException` slip through without a single compiler complaint—and how does `try-with-resources` prevent leaked files forever?

## The Mental Model: Recoverable External Failures vs. Programmer Bugs

- **Checked exceptions** (`IOException`, `SQLException`, subclasses of `Exception` except `RuntimeException`) represent external conditions a caller can reasonably recover from—so the compiler enforces `try/catch` or `throws`.
- **Unchecked exceptions** (`IllegalArgumentException`, `NullPointerException`, subclasses of `RuntimeException`) usually indicate programming bugs or bad arguments.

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

## Practice

1. Write a method reading the first 3 lines of a file using `try-with-resources` and handling `IOException` cleanly.
2. Create an unchecked `InvalidRatingException` thrown when a book rating is outside `1..5`.
3. Explain in two sentences why `try-with-resources` beats manual `finally { stream.close(); }`.
