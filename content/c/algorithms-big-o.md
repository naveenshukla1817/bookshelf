---
title: "23. Algorithms & Big-O"
order: 23
readTime: "12 min"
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

## Practice

1. Benchmark linear search vs `binary_search` on a sorted array of 1,000,000 integers using `<time.h>` (`clock()`).
2. Implement bubble sort with an early-exit `swapped` flag and compare its runtime to `merge_sort` for `n = 50000`.
3. Write a comparator function and sort an array of `int` in descending order using `<stdlib.h>`'s `qsort`.
