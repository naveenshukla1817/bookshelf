---
title: "02. Java Foundations"
order: 2
readTime: "8 min"
level: "Beginner"
---

# Java Foundations

How can the exact same compiled Java `.class` file run unchanged on Windows, macOS, and Linux servers—and why must every file start with a `class` matching its filename?

## The Mental Model: Write Once, Run Inside the JVM

Unlike C (which compiles to CPU-specific machine code), `javac` compiles Java source files into portable **bytecode** (`.class`). The **JVM (Java Virtual Machine)** executes that bytecode everywhere and manages heap memory automatically with a Garbage Collector.

```java
public class Hello {
    public static void main(String[] args) {
        String language = "Java";
        int version = 21;
        System.out.println("Running " + language + " " + version);
    }
}
```

On Java 11+, you can run single-file programs directly without a separate compile step:

```bash
java Hello.java
```

## Naming & Structure Rules

- A `public class Hello` **must** live inside a file named `Hello.java` (exact same capitalization).
- `main(String[] args)` is the entry point where the JVM starts execution.
- Statements end with `;` and blocks wrap in `{ }`.

## Reading Input With `Scanner`

```java
import java.util.Scanner;

public class Greeter {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.print("Your name: ");
        String name = scanner.nextLine();
        System.out.println("Welcome, " + name + "!");
    }
}
```

## Watch Out: `Scanner.nextInt()` Followed by `nextLine()`

Calling `scanner.nextInt()` leaves the trailing Enter `\n` sitting in the input buffer—so an immediate `scanner.nextLine()` reads an empty string! Either consume the newline (`scanner.nextLine();`) or parse `Integer.parseInt(scanner.nextLine())`.

## Practice

1. Write and run `Profile.java` that prints your name, goal, and `2026`.
2. Read a user's age and favorite book using `Scanner` cleanly without skipping lines.
3. Run `javac Profile.java` followed by `java Profile` to inspect the generated `.class` bytecode file.
