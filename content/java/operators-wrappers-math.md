---
title: "04. Operators, Wrapper Classes & Math"
order: 4
readTime: "3 min"
level: "Beginner"
---

# Operators, Wrapper Classes & Math

Why does `Integer.valueOf(100) == Integer.valueOf(100)` return `true`, while `Integer.valueOf(200) == Integer.valueOf(200)` returns `false`—and why can `double` lose pennies on a simple invoice?

## The Mental Model: Primitive Values vs. Boxed Objects

Java's collections (`List<Integer>`, `Map<String, Double>`) can only store objects, not primitives like `int` or `double`. **Wrapper classes** (`Integer`, `Long`, `Double`, `Boolean`) bridge that gap by wrapping primitives inside heap objects.

Java automatically converts between them:
- **Autoboxing**: `Integer boxed = 42;` (compiles to `Integer.valueOf(42)`)
- **Unboxing**: `int raw = boxed;` (compiles to `boxed.intValue()`)

```java
// Integer caches values from -128 to 127!
Integer a = 100, b = 100;
Integer x = 200, y = 200;

System.out.println(a == b);      // true  (same cached object)
System.out.println(x == y);      // false (two distinct heap objects!)
System.out.println(x.equals(y)); // true  (ALWAYS use .equals() on wrappers)
```

## Bitwise, Ternary & Precedence Shortcuts

Beyond `+`, `-`, `*`, `/`, `%`, Java supports compound assignment (`+=`, `*=`), prefix/postfix (`++i` vs `i++`), and the ternary operator (`condition ? whenTrue : whenFalse`).

```java
int score = 84;
String grade = (score >= 90) ? "A" : "B"; // Clean single-line branch

int flags = 0b0101;
boolean hasWrite = (flags & 0b0100) != 0; // Bitwise AND mask check
```

## `Math` & `BigDecimal` for Exact Arithmetic

`java.lang.Math` provides fast floating-point utilities (`Math.max`, `Math.abs`, `Math.pow`, `Math.round`, `Math.random()`). However, binary `double` cannot represent `0.1` or `0.2` exactly—use `BigDecimal` (initialized from `String`) for money and tax math!

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

System.out.println(0.1 + 0.2); // 0.30000000000000004 (binary float drift!)

BigDecimal price = new BigDecimal("19.99");
BigDecimal taxRate = new BigDecimal("0.0825");
BigDecimal total = price.add(price.multiply(taxRate))
                        .setScale(2, RoundingMode.HALF_UP);
System.out.println(total); // 21.64 (exact!)
```

## Watch Out: Unboxing `null` & `new BigDecimal(double)`

1. Unboxing a `null` wrapper (`Integer n = null; int k = n;`) throws an immediate `NullPointerException`.
2. Calling `new BigDecimal(0.1)` captures the imprecise binary float `0.10000000000000000555...`! Always pass a `String` (`new BigDecimal("0.1")`) or `BigDecimal.valueOf(0.1)`.

## Key Takeaways

- Wrapper classes (`Integer`, `Double`, `Boolean`) allow primitives inside generic collections via autoboxing and unboxing.
- Because `Integer` caches `-128..127` and creates distinct objects outside that range, always compare wrapper objects with `.equals()` instead of `==`.
- Unboxing a `null` wrapper reference throws an immediate `NullPointerException`.
- Use `BigDecimal` constructed from a `String` (never `new BigDecimal(double)`) for exact decimal money and tax calculations.

## Related Chapters

- [03. Variables, Types & Operators](/book/java/02-variables-types)
- [16. Collections](/book/java/08-collections)
- [18. Generics](/book/java/09-generics)

## Practice

1. Write a quick experiment comparing `Integer` values `127` and `128` using `==` and `.equals()`.
2. Generate a random integer in `[1, 100]` using `Math.random()` or `java.util.Random`.
3. Calculate a restaurant bill with `BigDecimal`: subtotal `"48.50"`, 8.5% tax, and 18% tip rounded with `RoundingMode.HALF_UP`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`127` falls inside the `IntegerCache` range (`-128..127`), whereas `128` allocates two distinct heap `Integer` instances:

```java
Integer a = 127, b = 127;
Integer c = 128, d = 128;

System.out.println(a == b);      // true  (cached instance)
System.out.println(c == d);      // false (different heap objects!)
System.out.println(c.equals(d)); // true  (same numeric value)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

With `Random.nextInt(1, 101)` (Java 17+, upper bound exclusive) or `Math.random()`:

```java
int roll = (int) (Math.random() * 100) + 1;
// Or on Java 17+:
int roll2 = new java.util.Random().nextInt(1, 101);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Construct every decimal from a `String` and round the final total to 2 decimal places:

```java
BigDecimal subtotal = new BigDecimal("48.50");
BigDecimal tax = subtotal.multiply(new BigDecimal("0.085"));
BigDecimal tip = subtotal.multiply(new BigDecimal("0.18"));
BigDecimal total = subtotal.add(tax).add(tip).setScale(2, RoundingMode.HALF_UP);
System.out.println(total); // 61.35
```

</details>
