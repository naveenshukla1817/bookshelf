---
title: "02. Variables, Types & Operators"
order: 2
readTime: "9 min"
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

## Practice

1. Write a program converting `double celsius` to `fahrenheit` and casting the rounded result to `int`.
2. Compare two `String` inputs safely using `"yes".equalsIgnoreCase(input)`.
3. Explain why `var x;` without an initializer fails to compile in Java.
