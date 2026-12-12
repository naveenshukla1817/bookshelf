---
title: "15. Exceptions Basics & Logging"
order: 15
readTime: "5 min"
level: "Intermediate"
---

# Exceptions Basics & Logging

Why does scattering `System.out.println` across a backend service fail you the moment a bug happens at 3 a.m. in production—and how do you read a 40-line Java stack trace in three seconds?

## The Mental Model: Structured Failure Handling & Observability

An exception unwinds the call stack until a matching `catch` block handles it. Keep handling clean with three core tools:
1. **`try / catch / finally`**: `finally` always runs (even on `return` or exception) for cleanup—though `try-with-resources` is preferred for `AutoCloseable` streams.
2. **Multi-catch (`|`)**: Collapse identical catch bodies without duplicating code.
3. **`throw` vs `throws`**: `throw` actively fires an exception object (`throw new IllegalArgumentException(...)`); `throws` warns callers in a method signature that a checked exception may propagate.

```java
import java.io.IOException;
import java.nio.file.*;
import java.sql.SQLException;

public String loadConfig(Path path) throws IOException {
    if (!Files.exists(path)) {
        throw new IllegalArgumentException("Missing config: " + path);
    }
    return Files.readString(path);
}

// Multi-catch for unrelated exception types:
try {
    syncDatabase();
} catch (IOException | SQLException ex) {
    // Handle both cleanly in one place
}
```

## Reading Stack Traces Backwards-to-Top

When an exception prints, read **top line** (type + message), then scan **top-down** for the first line belonging to *your* package (`com.acme...`), and check any `Caused by:` section at the bottom—that bottom cause is usually the real root failure!

## Real Logging vs. `System.out.println`

`System.out.println` lacks timestamps, log levels (`ERROR`, `WARN`, `INFO`, `DEBUG`), thread names, and file rotation. Use **`java.util.logging` (JUL)** built into the JDK or **SLF4J** (standard in Maven/Spring apps):

```java
import java.util.logging.Level;
import java.util.logging.Logger;

public class BillingService {
    private static final Logger LOG = Logger.getLogger(BillingService.class.getName());

    public void charge(String orderId) {
        try {
            LOG.info(() -> "Charging order " + orderId); // Lazy lambda!
            // ...
        } catch (RuntimeException ex) {
            LOG.log(Level.SEVERE, "Payment failed for " + orderId, ex);
        }
    }
}
```

With SLF4J, parameterized messages (`log.error("Failed order {}", orderId, ex)`) skip string formatting entirely when that log level is disabled.

## Watch Out: Swallowing Exceptions & Losing Stack Traces

Never write `catch (Exception e) {}` or log only `e.getMessage()`! Swallowing an exception hides corrupted state, and dropping `e` discards the stack trace—always pass the exception object as the final logger argument (`LOG.log(Level.SEVERE, msg, ex)`).

## Key Takeaways

- Use `try / catch / finally` (or `try-with-resources`), `throw` to raise exceptions, `throws` to declare checked ones, and multi-catch (`A | B`) to avoid duplicate handlers.
- Read stack traces from the top exception message down to your own package lines, then check the bottom `Caused by:` section for the true root failure.
- Replace `System.out.println` with structured logging (`java.util.logging` or SLF4J) that records timestamps, severity levels, thread names, and full stack traces.
- Never swallow exceptions or omit the exception argument when logging errors (`LOG.log(Level.SEVERE, msg, ex)`).

## Related Chapters

- [14. Exceptions](/book/java/07-exceptions)
- [23. Modern File I/O (NIO.2) & Optional](/book/java/11-file-io-optional)
- [06. Error Handling & Envelopes (REST APIs)](/book/rest-apis/06-error-handling-envelopes)

## Practice

1. Write a method `parsePort(String raw)` that throws `IllegalArgumentException` if the port isn't in `1..65535`.
2. Catch `NumberFormatException | IllegalArgumentException` in a single multi-catch block and log it with `java.util.logging.Logger`.
3. Deliberately trigger a chained exception (`new RuntimeException("Wrapped", cause)`) and locate both the outer line and the `Caused by:` root line.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`Integer.parseInt` throws `NumberFormatException` (a subclass of `IllegalArgumentException`), and explicit range checking guards the valid port bounds:

```java
public static int parsePort(String raw) {
    int port = Integer.parseInt(raw);
    if (port < 1 || port > 65_535) {
        throw new IllegalArgumentException("Port out of range (1..65535): " + port);
    }
    return port;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Note that in multi-catch (`A | B`), neither exception type may be a subclass of the other (`NumberFormatException` extends `IllegalArgumentException`, so catch `IllegalArgumentException` alone or combine unrelated types such as `IOException | IllegalArgumentException`):

```java
private static final Logger LOG = Logger.getLogger("PortLoader");

try {
    int port = Integer.parseInt(Files.readString(Path.of("port.txt")).strip());
    if (port < 1 || port > 65_535) throw new IllegalArgumentException("Invalid port: " + port);
} catch (IOException | IllegalArgumentException ex) {
    LOG.log(Level.SEVERE, "Failed to load valid port", ex);
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
try {
    try {
        Integer.parseInt("abc");
    } catch (NumberFormatException cause) {
        throw new RuntimeException("Wrapped config failure", cause);
    }
} catch (RuntimeException ex) {
    ex.printStackTrace();
}
```

In the output, the top section shows `java.lang.RuntimeException: Wrapped config failure` at the outer `throw` line, while the bottom `Caused by: java.lang.NumberFormatException: For input string: "abc"` points directly to `Integer.parseInt("abc")`.

</details>
