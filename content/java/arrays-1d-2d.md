---
title: "07. Arrays: 1D, 2D & java.util.Arrays"
order: 7
readTime: "10 min"
level: "Beginner"
---

# Arrays: 1D, 2D & java.util.Arrays

Why does `System.out.println(myArray)` print cryptic gibberish like `[I@6d06d69c` instead of the numbers inside—and how can a Java 2D array have rows of completely different lengths?

## The Mental Model: Fixed-Length Contiguous Slots

An **array** allocates a fixed number of slots of one type in memory, indexed from `0` to `arr.length - 1` (`length` is a field, not a method!). Unlike `ArrayList`, an array cannot grow or shrink after creation.

```java
int[] scores = {88, 95, 72, 91};
int[] empty = new int[4]; // Defaults to [0, 0, 0, 0]

System.out.println(scores[1]);    // 95
System.out.println(scores.length); // 4
```

## 2D & Jagged Arrays

In Java, a 2D array (`int[][]`) is actually an **array of arrays**. Each row is an independent `int[]` reference—so rows don't even have to share the same length (a **jagged array**):

```java
int[][] matrix = {
    {1, 2, 3},
    {4, 5},       // Shorter row! Perfectly valid in Java
    {6, 7, 8, 9}
};

for (int[] row : matrix) {
    for (int val : row) {
        System.out.print(val + " ");
    }
    System.out.println();
}
```

## Essential `java.util.Arrays` Utilities

Never hand-write bubble sort or array-printing loops when `java.util.Arrays` already optimizes them:

| Method | Purpose | Note |
| :--- | :--- | :--- |
| `Arrays.toString(arr)` | Human-readable 1D print | Use `deepToString(m)` for 2D! |
| `Arrays.sort(arr)` | Dual-pivot Quicksort in place | Requires sorted array for `binarySearch` |
| `Arrays.copyOf(arr, len)` | Resize or duplicate 1D array | Truncates or pads with defaults |
| `Arrays.fill(arr, val)` | Fill every slot with `val` | Great for DP/grid initialization |
| `Arrays.equals(a, b)` | Element-wise equality | Use `deepEquals` for 2D arrays |

```java
import java.util.Arrays;

int[] nums = {40, 10, 30, 20};
Arrays.sort(nums);                             // [10, 20, 30, 40]
int idx = Arrays.binarySearch(nums, 30);       // 2
int[] expanded = Arrays.copyOf(nums, 6);       // [10, 20, 30, 40, 0, 0]
System.out.println(Arrays.toString(expanded));
```

## Watch Out: `==` on Arrays & Shallow 2D Copies

1. Calling `a == b` or `a.equals(b)` on arrays checks **reference identity**, not contents! Always use `Arrays.equals(a, b)` (or `Arrays.deepEquals` for nested arrays).
2. `Arrays.copyOf(matrix, matrix.length)` on a `2D` array only copies row *references*—mutating `copy[0][0]` mutates `matrix[0][0]` too! Clone each row individually for a true deep copy.

## Practice

1. Create a 1D `double[]` of five temperatures, sort it with `Arrays.sort`, and print it with `Arrays.toString`.
2. Build a 3-row jagged `int[][]` triangle (`length 1, 2, 3`), fill it with sequential numbers, and print it with `Arrays.deepToString`.
3. Write a helper `int[][] deepCopy(int[][] src)` using `Arrays.copyOf` on each row and verify modifying the copy does not change `src`.
