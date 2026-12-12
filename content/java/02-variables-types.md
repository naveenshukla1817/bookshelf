---
title: "03. Variables, Types & Operators"
order: 3
readTime: "3 min"
level: "Beginner"
---

# Variables, Types & Operators

Why does `new String("hi") == new String("hi")` evaluate to **`false`** in Java—even though both strings hold the exact same letters?

## The Mental Model: Stack Primitives vs. Heap Object References

Java splits types into two worlds:
1. **8 Primitives** (`int`, `long`, `double`, `boolean`, `char`, `byte`, `short`, `float`): hold raw values directly—`==` compares their values.
2. **Reference Types** (`String`, arrays, objects): variables hold memory references to objects on the heap—`==` compares **addresses**, whereas `.equals()` compares **contents**!

| Type | Size | Example | Notes |
| :--- | :---: | :--- | :--- |
| `int` | 32-bit | `int n = 42;` | Default whole number |
| `long` | 64-bit | `long big = 9_000_000_000L;` | Requires `L` suffix |
| `double` | 64-bit | `double pi = 3.14159;` | Default decimal |
| `boolean` | 1 bit (logical) | `boolean ok = true;` | Only `true` or `false` (not `0`/`1`) |
| `String` | Reference | `String s = "Code";` | Immutable object |

```java
String a = new String("CodeShelf");
String b = new String("CodeShelf");

System.out.println(a == b);       // false (different heap objects!)
System.out.println(a.equals(b));  // true  (same characters!)

// Local type inference (Java 10+) — still 100% statically typed!
var chapterCount = 12;
double ratio = (double) 5 / 2;    // 2.5
```

## Watch Out: NullPointerException on `.equals()`

Calling `userInput.equals("admin")` crashes with `NullPointerException` if `userInput` is `null`! Put the non-null literal first: `"admin".equals(userInput)` safely returns `false` even when `userInput` is `null`.

## Key Takeaways

- Java separates **8 primitive types** (`int`, `long`, `double`, `boolean`, etc.) that store values directly from **reference types** (`String`, arrays, objects) that store heap references.
- Use `==` to compare primitive values, but always use `.equals()` (not `==`) to compare object contents like `String`.
- Local type inference (`var`) infers the static type from the right-hand initializer at compile time.
- Put known non-null string literals first (`"admin".equals(userInput)`) to avoid `NullPointerException`.

## Related Chapters

- [02. Java Foundations](/book/java/01-start)
- [04. Operators, Wrapper Classes & Math](/book/java/operators-wrappers-math)
- [08. Strings, StringBuilder & Text Blocks](/book/java/strings-stringbuilder)

## Practice

1. Write a program converting `double celsius` to `fahrenheit` and casting the rounded result to `int`.
2. Compare two `String` inputs safely using `"yes".equalsIgnoreCase(input)`.
3. Explain why `var x;` without an initializer fails to compile in Java.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Multiply by `9.0 / 5.0` (avoiding integer division `9 / 5 == 1`), add `32`, then round before casting:

```java
double celsius = 36.6;
double fahrenheit = (celsius * 9.0 / 5.0) + 32.0;
int rounded = (int) Math.round(fahrenheit); // 98
System.out.println(rounded);
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Calling `.equalsIgnoreCase` on the non-null literal `"yes"` safely handles `null` inputs without crashing:

```java
String input = null;
boolean confirmed = "yes".equalsIgnoreCase(input); // false (no NullPointerException!)
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Java is statically typed, and `var` is **type inference**, not dynamic typing. Without an initializer (`var x = 10;`), the compiler has no expression from which to infer the variable's type, so `var x;` is rejected at compile time.

</details>
