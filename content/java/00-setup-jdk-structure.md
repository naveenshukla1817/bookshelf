---
title: "01. Setup, JDK & Project Structure"
order: 1
readTime: "5 min"
level: "Beginner"
---

# Setup, JDK & Project Structure

Why can someone with only a JRE run a Java app, yet get an error the moment they try to compile `.java` code—and why do professional projects bury source files inside `src/main/java/com/...`?

## The Mental Model: Toolbox vs. Engine vs. Blueprint

Java separates the **build tools** from the **execution runtime**, and enforces a strict folder-to-package map so thousands of classes never collide:

| Component | What It Contains | Who Needs It |
| :--- | :--- | :--- |
| **JVM** | Bytecode interpreter, JIT compiler, Garbage Collector | Every machine running Java |
| **JRE** | JVM + standard core libraries (`java.base`, etc.) | End users running compiled apps |
| **JDK** | JRE + `javac` compiler, `javadoc`, `jar`, `jdb` | Developers writing & building Java |

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "JDK, JRE & JVM Execution Architecture",
  "caption": "Each outer layer wraps the layer inside it: the JDK adds developer tools on top of the JRE, which bundles core libraries around the JVM engine.",
  "items": [
    { "label": "JDK (Development Kit)", "sub": "javac, javadoc, jar, jdb", "tone": "accent" },
    { "label": "JRE (Runtime Environment)", "sub": "java.base & core libs", "tone": "amber" },
    { "label": "JVM (Virtual Machine)", "sub": "Bytecode, JIT, GC", "tone": "emerald" }
  ]
}
```

Install a **Long-Term Support (LTS)** JDK (Java 17 or Java 21) via SDKMAN, Homebrew, or Eclipse Temurin, and check it in your terminal:

```bash
java -version
javac -version
```

## Standard Maven / Gradle Project Layout

Whether you use **IntelliJ IDEA**, **VS Code** (Extension Pack for Java), or the command line, modern Java projects follow the standard directory layout:

```text
my-app/
├── pom.xml                          # Maven config (or build.gradle)
└── src/
    ├── main/java/com/acme/App.java  # Production code (package com.acme;)
    ├── main/resources/              # Configs & templates
    └── test/java/com/acme/AppTest.java
```

A `package` declaration at the top of a file **must** match its folder path below `src/main/java/`.

## Packages, Imports & Access Modifiers

Use `import` to bring classes from other packages into scope (`java.lang.*` like `String` and `System` are imported automatically). Control visibility across packages with access modifiers:

| Modifier | Same Class | Same Package | Subclass (Other Pkg) | Everywhere |
| :--- | :---: | :---: | :---: | :---: |
| `public` | Yes | Yes | Yes | Yes |
| `protected` | Yes | Yes | Yes | No |
| *(default / package-private)* | Yes | Yes | No | No |
| `private` | Yes | No | No | No |

```java
package com.acme.billing;

import java.time.LocalDate; // Explicit import beats wildcard imports

public class Invoice {
    private final String id;          // Hidden internal state
    LocalDate issuedOn;               // Package-private: helper classes in billing can read

    public Invoice(String id) {
        this.id = id;
        this.issuedOn = LocalDate.now();
    }
}
```

## Watch Out: Mismatched `package` and Folder Paths

Putting `package com.acme;` in a file stored directly inside `src/main/java/App.java` instead of `src/main/java/com/acme/App.java` causes `javac` or your IDE to fail resolving imports. Always match folder hierarchy to dot-separated package names.

## Key Takeaways

- The **JVM** executes bytecode, the **JRE** adds standard libraries, and the **JDK** includes the compiler and developer tools (`javac`, `jar`, `javadoc`).
- Professional Java projects follow the `src/main/java`, `src/main/resources`, and `src/test/java` directory layout used by Maven and Gradle.
- Every `package` declaration must match its folder hierarchy under `src/main/java` so the compiler and IDE can resolve types cleanly.
- Use `private` for internal state, package-private for package helpers, and `public` for intentional API boundaries.

## Related Chapters

- [02. Java Foundations](/book/java/01-start)
- [26. Build & Testing: Maven, JUnit & Mockito](/book/java/build-testing-junit-mockito)
- [29. JVM Internals & Modern Java](/book/java/jvm-internals-modern-java)

## Practice

1. Verify `java -version` and `javac -version` in your terminal and confirm both report JDK 17 or 21.
2. Create `src/main/java/com/example/Greeting.java` with `package com.example;` and a `public` method called from `Main.java` in another package.
3. Add a `private` field and a package-private field to `Greeting`, then observe which compiler error appears when `Main` accesses each directly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Both commands should report the same major LTS version (17 or 21):

```bash
java -version   # e.g. openjdk version "21.0.4"
javac -version  # e.g. javac 21.0.4
```

If `javac` is missing or shows a different version, update your `JAVA_HOME` and `PATH` environment variables (or switch via `sdk use java 21.0.4-tem`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Place `Greeting.java` in `src/main/java/com/example/Greeting.java` and `Main.java` in `src/main/java/com/app/Main.java`:

```java
// src/main/java/com/example/Greeting.java
package com.example;

public class Greeting {
    public String sayHello(String name) {
        return "Hello, " + name + "!";
    }
}

// src/main/java/com/app/Main.java
package com.app;

import com.example.Greeting;

public class Main {
    public static void main(String[] args) {
        System.out.println(new Greeting().sayHello("Java"));
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Because `Main` is in `com.app` (a different package from `com.example`), direct access to both fields fails at compile time:

- `private` field: `error: secret has private access in Greeting`
- package-private field (no modifier): `error: note is not public in Greeting; cannot be accessed from outside package`

Only `public` members (or `protected` via subclassing) cross package boundaries.

</details>
