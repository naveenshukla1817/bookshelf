---
title: "05. Control Flow"
order: 5
readTime: "3 min"
level: "Beginner"
---

# Control Flow

How did Java 14+ eliminate classic `switch` fall-through bugs forever—and why can `if (count = 1)` never sneak into Java the way it does in C?

## The Mental Model: Strict Booleans & Expression Switches

Java refuses to treat numbers like `0` or `1` as booleans—conditions in `if` and `while` **must** evaluate to `boolean`. Modern Java also upgrades `switch` into a clean arrow expression (`->`) with zero fall-through!

## Branching & Arrow `switch` Expressions

```java
int day = 6;
String kind = switch (day) {
    case 1, 2, 3, 4, 5 -> "Weekday";
    case 6, 7          -> "Weekend";
    default            -> "Invalid";
};
System.out.println(kind);  // Weekend
```

Because arrow `switch` does not fall through, you never need `break;`—and when used as an expression returning a value, the compiler checks that you handled all cases (`default`)!

## Loops: Classic `for`, Enhanced `for-each`, and `while`

```java
int[] scores = {91, 84, 77, 95};

// Enhanced for-each (cleanest when you don't need the index)
int sum = 0;
for (int score : scores) {
    sum += score;
}
System.out.println("Average: " + (double) sum / scores.length);
```

Use `break` to exit a loop early, `continue` to skip to the next iteration, and labeled `break outer;` if you ever need to exit nested loops cleanly.

## Watch Out: Enhanced `for-each` Cannot Modify Array Slots

Writing `for (int x : scores) { x = 0; }` only overwrites the local loop copy `x`—the array stays unchanged! Use an indexed loop `for (int i = 0; i < scores.length; i++)` whenever you need to mutate array elements.

## Key Takeaways

- Java requires strict `boolean` conditions in `if` and `while`, preventing accidental `if (count = 1)` assignment bugs.
- Arrow `switch` expressions (`case X -> value;`) eliminate fall-through bugs and enforce exhaustiveness when returning a value.
- Enhanced `for-each` loops are ideal for read-only traversal, whereas indexed `for` loops are needed when mutating array elements or tracking indices.
- `break`, `continue`, and labeled jumps (`break outer;`) give explicit control over loop termination.

## Related Chapters

- [06. Loops & Control Flow Complete](/book/java/loops-control-flow-complete)
- [07. Arrays: 1D, 2D & java.util.Arrays](/book/java/arrays-1d-2d)
- [09. Methods & Overloading](/book/java/04-methods)

## Practice

1. Convert a score `0–100` into letter grades (`A`, `B`, `C`, `D`, `F`) using `if / else if`.
2. Use a modern arrow `switch` expression to return the number of days in a month string (`"Feb"`, `"Apr"`, etc.).
3. Find the maximum value in an `int[]` array using an enhanced `for` loop.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check thresholds from highest to lowest so each branch catches its range cleanly:

```java
int score = 87;
char grade;
if (score >= 90) {
    grade = 'A';
} else if (score >= 80) {
    grade = 'B';
} else if (score >= 70) {
    grade = 'C';
} else if (score >= 60) {
    grade = 'D';
} else {
    grade = 'F';
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Group months sharing the same day count with comma-separated `case` labels:

```java
String month = "Apr";
int days = switch (month) {
    case "Jan", "Mar", "May", "Jul", "Aug", "Oct", "Dec" -> 31;
    case "Apr", "Jun", "Sep", "Nov" -> 30;
    case "Feb" -> 28;
    default -> throw new IllegalArgumentException("Unknown month: " + month);
};
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Initialize `max` to the first element (`scores[0]`) so negative arrays work accurately too:

```java
int[] scores = {91, 84, 77, 95};
int max = scores[0];
for (int s : scores) {
    if (s > max) {
        max = s;
    }
}
System.out.println("Max: " + max); // 95
```

</details>
