---
title: "09. Methods & Overloading"
order: 9
readTime: "3 min"
level: "Beginner"
---

# Methods & Overloading

If Java passes *everything* by value—why does passing an `int[]` array into a method let the method modify the caller's array elements, yet reassigning `arr = new int[5]` inside the method leaves the caller untouched?

## The Mental Model: Passing a Copy of the Reference

In Java, primitives pass a copy of their value; objects and arrays pass a **copy of the reference (address)**! So the method points to the *same* heap array and can mutate its slots—but pointing the local parameter at a brand-new array only updates the method's copy.

```java
public class MathHelpers {
    // Method overloading: same name, different parameter lists
    public static int max(int a, int b) {
        return a > b ? a : b;
    }

    public static double max(double a, double b) {
        return a > b ? a : b;
    }

    // Varargs: accepts 0 or more ints (packed into an array!)
    public static int sum(int... numbers) {
        int total = 0;
        for (int n : numbers) total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(max(4, 9));
        System.out.println(sum(10, 20, 30));
    }
}
```

## Watch Out: Return-Type-Only Overloading Fails

You **cannot** overload a method solely by changing its return type (`int foo()` and `double foo()` in the same class will not compile)—the parameter list must differ! Also, a varargs parameter (`int... nums`) must always be the **last** parameter in a method.

## Key Takeaways

- Java is strictly **pass-by-value**: primitives copy their raw value, while object/array parameters copy the reference address.
- Mutating an object or array through a copied reference updates the caller's object, whereas reassigning the parameter variable does not.
- Method overloading requires differing parameter lists (count, types, or order)—differing only by return type does not compile.
- Varargs (`Type... args`) packs zero or more arguments into an array and must always appear as the final parameter.

## Related Chapters

- [05. Control Flow](/book/java/03-control-flow)
- [10. Classes & Objects](/book/java/05-classes-objects)
- [07. Arrays: 1D, 2D & java.util.Arrays](/book/java/arrays-1d-2d)

## Practice

1. Write three overloaded `area` methods: circle (`double radius`), rectangle (`double w, double h`), and square (`int side`).
2. Write a varargs `joinWords(String separator, String... words)` helper.
3. Test mutating `arr[0] = 99` vs reassigning `arr = new int[]{1}` inside a helper method to verify pass-by-value behavior.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Each overload has a distinct parameter signature:

```java
public static double area(double radius) {
    return Math.PI * radius * radius;
}

public static double area(double w, double h) {
    return w * h;
}

public static int area(int side) {
    return side * side;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Put `String separator` first and the varargs `String... words` last, then delegate to `String.join`:

```java
public static String joinWords(String separator, String... words) {
    return String.join(separator, words);
}
// joinWords(" - ", "Java", "Methods", "Varargs") -> "Java - Methods - Varargs"
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
static void tweak(int[] arr) {
    arr[0] = 99;          // Mutates caller's heap array
    arr = new int[]{1};   // Reassigns local reference copy only
}

int[] nums = {10, 20};
tweak(nums);
// nums[0] is now 99, NOT 1!
```

The method receives a copy of the reference pointing to `{10, 20}`, so `arr[0] = 99` is visible to the caller while `arr = new int[]{1}` only rebinds the local parameter.

</details>
