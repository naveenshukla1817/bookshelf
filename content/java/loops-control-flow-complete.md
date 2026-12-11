---
title: "06. Loops & Control Flow Complete"
order: 6
readTime: "10 min"
level: "Beginner"
---

# Loops & Control Flow Complete

How can you exit two nested loops in a single jump without ugly boolean flags—and how does Java 21 let `switch` inspect both the *type* and *value* of an object at once?

## The Mental Model: Choosing the Right Loop

Every Java loop trades off **control** for **readability**:

| Loop | Best When | Evaluates Condition |
| :--- | :--- | :--- |
| `for (init; cond; step)` | You need an index or fixed step | Before each iteration |
| `for (var item : col)` | Iterating every item cleanly | Implicitly via iterator |
| `while (cond)` | Unknown iteration count (`>= 0` times) | Before each iteration |
| `do { ... } while (cond)` | Must run at least once (menus, retries) | After each iteration |

```java
// do-while guarantees at least one attempt
int attempts = 0;
boolean connected;
do {
    attempts++;
    connected = (attempts == 2); // Simulated retry
} while (!connected && attempts < 3);
```

## Labeled `break` and `continue`

Normally `break` and `continue` affect only the innermost loop. Prefixing an outer loop with a label (`outer:`) lets you jump straight out of nested grids cleanly:

```java
int[][] grid = {{1, 4}, {9, -1}, {3, 8}};

outer:
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] < 0) {
            System.out.println("Found negative at (" + r + "," + c + ")");
            break outer; // Exits BOTH loops immediately
        }
    }
}
```

## Pattern-Matching `switch` (Java 21)

Modern `switch` goes far beyond `int` and `String` constants. You can match on **types**, bind a typed variable inline, and attach `when` guards—with the compiler checking exhaustiveness and `null` safety:

```java
static String formatInput(Object obj) {
    return switch (obj) {
        case null -> "empty input";
        case Integer i when i > 0 -> "positive int: " + i;
        case Integer i -> "non-positive int: " + i;
        case String s -> "text (" + s.length() + " chars)";
        default -> "other: " + obj.getClass().getSimpleName();
    };
}
```

## Watch Out: Infinite `while` Loops & Guard Ordering

1. Forgetting to update the loop variable inside a `while` loop (`i++`) traps the program forever.
2. In pattern-matching `switch`, placing `case Integer i` *before* `case Integer i when i > 0` fails to compile—more specific guarded patterns must always appear before unguarded ones!

## Practice

1. Write a `do-while` loop that prompts (or simulates reading) until a password is at least 8 characters long.
2. Search a 2D `char[][]` matrix for `'X'` using a labeled `break` and print its coordinates.
3. Write a Java 21 pattern-matching `switch` method `describe(Object o)` handling `null`, positive `Double`, `String`, and `default`.
