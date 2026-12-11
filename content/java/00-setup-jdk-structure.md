---
title: "01. Setup, JDK & Project Structure"
order: 1
readTime: "9 min"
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

## Practice

1. Verify `java -version` and `javac -version` in your terminal and confirm both report JDK 17 or 21.
2. Create `src/main/java/com/example/Greeting.java` with `package com.example;` and a `public` method called from `Main.java` in another package.
3. Add a `private` field and a package-private field to `Greeting`, then observe which compiler error appears when `Main` accesses each directly.
