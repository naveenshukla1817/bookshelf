---
title: "23. Algorithms & Big-O"
order: 23
readTime: "5 min"
level: "Advanced"
---

# Algorithms & Big-O

Why does sorting 1,000,000 integers take 20 minutes with bubble sort—but less than 0.1 seconds with merge sort or `qsort` on the exact same CPU?

## The Mental Model: Scaling Curves Matter More Than Micro-Tweaks

**Big-O notation** measures how an algorithm's step count grows as input size $n$ scales toward infinity:
- $O(1)$: array indexing (`arr[i]`) — constant time.
- $O(\log n)$: **binary search** — cuts the search space in half every step (~20 steps for 1,000,000 items!).
- $O(n)$: **linear search** — scans item by item.
- $O(n \log n)$: **merge sort / quicksort** — divides and conquers.
- $O(n^2)$: **bubble / insertion sort** — nested loops; explodes when $n$ grows 10x (100x slower!).

## Linear vs Binary Search

Binary search requires a **sorted** array and avoids integer overflow when computing `mid`:

```c
int binary_search(const int *arr, int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // avoids (lo + hi) overflow!
        if (arr[mid] == target) return mid;
        if (arr[mid] < target)  lo = mid + 1;
        else                    hi = mid - 1;
    }
    return -1;
}
```

## Merge Sort vs Quicksort in C

**Merge sort** guarantees $O(n \log n)$ worst-case time and is **stable**, at the cost of $O(n)$ scratch buffer memory:

```c
#include <stdlib.h>
#include <string.h>

void merge(int *a, int *tmp, int l, int mid, int r) {
    int i = l, j = mid + 1, k = l;
    while (i <= mid && j <= r)
        tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= r)   tmp[k++] = a[j++];
    memcpy(a + l, tmp + l, (size_t)(r - l + 1) * sizeof(int));
}

void merge_sort(int *a, int *tmp, int l, int r) {
    if (l >= r) return;
    int mid = l + (r - l) / 2;
    merge_sort(a, tmp, l, mid);
    merge_sort(a, tmp, mid + 1, r);
    merge(a, tmp, l, mid, r);
}
```

In production C, prefer standard library `qsort` (usually an $O(n \log n)$ hybrid sort) unless you specifically need guaranteed stability or custom cache tuning.

## Watch Out: Overflowing `mid` & Naive Quicksort Pivots

1. Writing `(lo + hi) / 2` overflows signed `int` when `lo + hi > INT_MAX`. Always write `lo + (hi - lo) / 2`.
2. Picking `arr[0]` as quicksort's pivot degrades to $O(n^2)$ on already-sorted arrays—use a random or median-of-three pivot.

## Key Takeaways

- Asymptotic complexity ($O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$) dominates wall-clock runtime as $n$ scales.
- Always compute `mid = lo + (hi - lo) / 2` in binary search and merge sort to avoid signed integer overflow.
- Merge sort guarantees $O(n \log n)$ worst-case stability with $O(n)$ scratch space; standard library `qsort` is the practical default in C.
- Naive quicksort pivots (like `arr[0]`) degrade to $O(n^2)$ on sorted inputs unless randomized or median-of-three pivots are used.

## Related Chapters

- [Data Structures in C](/book/c/data-structures-part-2)
- [Bitwise Operations & Function Pointers](/book/c/11-bitwise-function-pointers)
- [Big-O Complexity (DSA)](/book/dsa/01-big-o-complexity)

## Practice

1. Benchmark linear search vs `binary_search` on a sorted array of 1,000,000 integers using `<time.h>` (`clock()`).
2. Implement bubble sort with an early-exit `swapped` flag and compare its runtime to `merge_sort` for `n = 50000`.
3. Write a comparator function and sort an array of `int` in descending order using `<stdlib.h>`'s `qsort`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use `clock()` before and after a loop of repeated searches (e.g., 1,000 lookups) so `binary_search`'s sub-millisecond timing is measurable:

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int linear_search(const int *a, int n, int target) {
    for (int i = 0; i < n; i++) if (a[i] == target) return i;
    return -1;
}

int main(void) {
    int n = 1000000;
    int *a = malloc((size_t)n * sizeof(int));
    for (int i = 0; i < n; i++) a[i] = i * 2;

    clock_t t0 = clock();
    volatile int idx = 0;
    for (int k = 0; k < 1000; k++) idx = linear_search(a, n, n * 2 - 2);
    clock_t t1 = clock();

    for (int k = 0; k < 1000; k++) idx = binary_search(a, n, n * 2 - 2);
    clock_t t2 = clock();

    (void)idx;
    printf("Linear: %.4fs | Binary: %.4fs\n",
           (double)(t1 - t0) / CLOCKS_PER_SEC,
           (double)(t2 - t1) / CLOCKS_PER_SEC);
    free(a);
    return 0;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

With `n = 50000` reverse-sorted items, bubble sort performs ~1.25 billion comparisons ($O(n^2)$), while `merge_sort` performs ~780,000 ($O(n \log n)$)—often 500x–2000x faster:

```c
#include <stdbool.h>

void bubble_sort(int *a, int n) {
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```c
#include <stdio.h>
#include <stdlib.h>

int cmp_desc(const void *pa, const void *pb) {
    int a = *(const int *)pa;
    int b = *(const int *)pb;
    return (b > a) - (b < a);
}

int main(void) {
    int nums[] = {5, 19, 2, 42, 11};
    size_t n = sizeof(nums) / sizeof(nums[0]);
    qsort(nums, n, sizeof(nums[0]), cmp_desc);
    for (size_t i = 0; i < n; i++) printf("%d ", nums[i]); // 42 19 11 5 2
    return 0;
}
```

</details>
