---
title: "07. Arrays: 1D, 2D & java.util.Arrays"
order: 7
readTime: "4 min"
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

## Key Takeaways

- Arrays hold fixed-length contiguous slots indexed `0 .. arr.length - 1` (`length` is a field, not a method).
- Java 2D arrays (`int[][]`) are arrays of row references, which allows **jagged arrays** with varying row lengths.
- Prefer `java.util.Arrays` utilities (`toString`, `deepToString`, `sort`, `binarySearch`, `copyOf`, `equals`) over hand-rolled loops.
- Compare arrays by content with `Arrays.equals` / `Arrays.deepEquals` (never `==`), and clone each row when deep-copying a 2D array.

## Related Chapters

- [05. Control Flow](/book/java/03-control-flow)
- [06. Loops & Control Flow Complete](/book/java/loops-control-flow-complete)
- [16. Collections](/book/java/08-collections)

## Practice

1. Create a 1D `double[]` of five temperatures, sort it with `Arrays.sort`, and print it with `Arrays.toString`.
2. Build a 3-row jagged `int[][]` triangle (`length 1, 2, 3`), fill it with sequential numbers, and print it with `Arrays.deepToString`.
3. Write a helper `int[][] deepCopy(int[][] src)` using `Arrays.copyOf` on each row and verify modifying the copy does not change `src`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`Arrays.sort` sorts in place in ascending order:

```java
double[] temps = {72.5, 65.0, 81.2, 68.4, 75.0};
Arrays.sort(temps);
System.out.println(Arrays.toString(temps)); // [65.0, 68.4, 72.5, 75.0, 81.2]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Allocate the outer array with `new int[3][]`, then allocate each row with `r + 1` slots:

```java
int[][] tri = new int[3][];
int val = 1;
for (int r = 0; r < tri.length; r++) {
    tri[r] = new int[r + 1];
    for (int c = 0; c < tri[r].length; c++) {
        tri[r][c] = val++;
    }
}
System.out.println(Arrays.deepToString(tri)); // [[1], [2, 3], [4, 5, 6]]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Copy each inner `int[]` independently so row references are not shared:

```java
static int[][] deepCopy(int[][] src) {
    int[][] copy = new int[src.length][];
    for (int i = 0; i < src.length; i++) {
        copy[i] = Arrays.copyOf(src[i], src[i].length);
    }
    return copy;
}
```

Changing `copy[0][0] = 999;` now leaves `src[0][0]` untouched.

</details>
