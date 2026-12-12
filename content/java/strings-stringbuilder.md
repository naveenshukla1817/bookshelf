---
title: "08. Strings, StringBuilder & Text Blocks"
order: 8
readTime: "3 min"
level: "Beginner"
---

# Strings, StringBuilder & Text Blocks

Why can building a 50,000-line CSV using `result += line` inside a `for` loop take several seconds—while switching to `StringBuilder` finishes in two milliseconds?

## The Mental Model: Immutable Strings in the Pool

In Java, `String` objects are **immutable**: once created, their characters never change. Because they are immutable, the JVM safely shares string literals in a **String Pool** (`"hello" == "hello"` is `true`). Any operation like `.toUpperCase()` or `+` allocates a **brand-new** `String` on the heap!

```java
String raw = "  Java 21  ";
String clean = raw.strip();                  // "Java 21" (Unicode-aware trim)
boolean hasNum = clean.contains("21");       // true
String[] parts = "a,b,c".split(",");         // ["a", "b", "c"]
String joined = String.join(" | ", parts);   // "a | b | c"
```

## `StringBuilder` Inside Loops

Concatenating with `+` inside a loop copies the entire growing string on every iteration ($O(n^2)$ memory traffic). `StringBuilder` maintains a mutable resizable buffer so appending stays amortized $O(1)$:

```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
    sb.append("Item #").append(i).append('\n');
}
String report = sb.toString();
```

## Text Blocks (`"""`) & Formatting (Java 15+)

Writing multi-line JSON, SQL, or HTML with `\n` and `\"` escapes is error-prone. **Text blocks** start with `"""` plus a newline and strip common leading indentation automatically:

```java
String payload = """
        {
          "user": "%s",
          "role": "%s",
          "active": %b
        }
        """.formatted("maya", "admin", true);

System.out.printf("Score: %.2f%% (%d pts)%n", 94.567, 42);
```

Notice `.formatted(...)` works directly on any `String`, replacing older `String.format(...)` calls cleanly.

## Watch Out: Calling String Methods Without Reassigning

Because `String` is immutable, calling `name.trim();` or `name.replace("a", "b");` by itself throws away the result! Always assign the return value: `name = name.trim();`. Also check `Objects.equals(s1, s2)` or `"admin".equals(role)` to avoid `NullPointerException` when comparing possibly-`null` strings.

## Key Takeaways

- `String` objects are **immutable**, enabling safe sharing in the JVM String Pool and thread safety—always reassign the result of `.strip()`, `.replace()`, or `.toLowerCase()`.
- Use `StringBuilder` inside loops to build strings in amortized $O(1)$ per append instead of $O(n^2)$ copying with `+`.
- Java 15+ **text blocks** (`"""`) preserve multi-line formatting for JSON, SQL, and HTML while stripping common leading indentation automatically.
- Prefer `.formatted(...)` on strings and `"literal".equals(var)` (or `Objects.equals`) to guard against `NullPointerException`.

## Related Chapters

- [03. Variables, Types & Operators](/book/java/02-variables-types)
- [07. Arrays: 1D, 2D & java.util.Arrays](/book/java/arrays-1d-2d)
- [22. Date & Time (java.time)](/book/java/date-time-java-time)

## Practice

1. Normalize a messy input `"  alice.smith@Example.COM  "` using `.strip()` and `.toLowerCase()`, then extract the domain with `.substring()` and `.indexOf('@')`.
2. Benchmark or write a loop building 10,000 comma-separated numbers using `StringBuilder`.
3. Create a parameterized SQL query using a Java text block (`"""`) and `.formatted(...)`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```java
String raw = "  alice.smith@Example.COM  ";
String clean = raw.strip().toLowerCase(); // "alice.smith@example.com"
String domain = clean.substring(clean.indexOf('@') + 1); // "example.com"
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Avoid trailing commas by appending `", "` only when `i > 1` (or using `StringJoiner`):

```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 10_000; i++) {
    if (i > 1) sb.append(',');
    sb.append(i);
}
String csv = sb.toString();
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
String table = "books";
String sql = """
        SELECT id, title, author
        FROM %s
        WHERE available = true
        ORDER BY title
        """.formatted(table);
```

*(For user-supplied values inside SQL `WHERE` clauses, always use JDBC `PreparedStatement` `?` placeholders instead of string formatting.)*

</details>
