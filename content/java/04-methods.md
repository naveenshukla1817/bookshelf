---
title: "09. Methods & Overloading"
order: 9
readTime: "9 min"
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

## Practice

1. Write three overloaded `area` methods: circle (`double radius`), rectangle (`double w, double h`), and square (`int side`).
2. Write a varargs `joinWords(String separator, String... words)` helper.
3. Test mutating `arr[0] = 99` vs reassigning `arr = new int[]{1}` inside a helper method to verify pass-by-value behavior.
