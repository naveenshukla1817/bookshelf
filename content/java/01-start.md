---
title: "02. Java Foundations"
order: 2
readTime: "3 min"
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

## Key Takeaways

- `javac` compiles `.java` source files into platform-independent `.class` bytecode executed by the JVM.
- A `public class` name must match its `.java` filename with identical capitalization, and execution begins at `public static void main(String[] args)`.
- On Java 11+, single-file programs can be launched directly with `java FileName.java`.
- Clear trailing newlines after `Scanner.nextInt()` (or parse `scanner.nextLine()`) so subsequent `nextLine()` calls do not read an empty string.

## Related Chapters

- [01. Setup, JDK & Project Structure](/book/java/00-setup-jdk-structure)
- [03. Variables, Types & Operators](/book/java/02-variables-types)
- [08. Strings, StringBuilder & Text Blocks](/book/java/strings-stringbuilder)

## Practice

1. Write and run `Profile.java` that prints your name, goal, and `2026`.
2. Read a user's age and favorite book using `Scanner` cleanly without skipping lines.
3. Run `javac Profile.java` followed by `java Profile` to inspect the generated `.class` bytecode file.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Save the code in a file named `Profile.java` matching the `public class` name:

```java
public class Profile {
    public static void main(String[] args) {
        System.out.println("Name: Asha");
        System.out.println("Goal: Master Java backend systems");
        System.out.println(2026);
    }
}
```

Run it directly with `java Profile.java`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Parse the integer from `nextLine()` so no stray `\n` remains in the input buffer:

```java
import java.util.Scanner;

public class Reader {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Age: ");
        int age = Integer.parseInt(sc.nextLine());
        System.out.print("Favorite book: ");
        String book = sc.nextLine();
        System.out.println("Age " + age + ", likes " + book);
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`javac Profile.java` produces `Profile.class` in the same folder, and `java Profile` (without `.class`) runs the compiled bytecode. You can inspect the bytecode instructions inside `Profile.class` using `javap -c Profile`.

</details>
