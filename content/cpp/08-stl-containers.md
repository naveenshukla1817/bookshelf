---
title: "15. STL Containers"
order: 15
readTime: "12 min"
level: "Intermediate"
---

# STL Containers

Why is `std::vector` almost always faster than `std::list` even when inserting or searching—and why can calling `vec.push_back(x)` silently **invalidate** pointers or iterators you grabbed two lines earlier?

## The Mental Model: Cache-Friendly Contiguous Memory Rules Modern CPUs

Modern CPUs prefetch sequential memory blazingly fast (`std::vector`, `std::array`), whereas node-based containers (`std::list`) scatter pointers across RAM and stall CPU caches. Always reach for `std::vector` first unless you have a measured reason not to!

| Container | Lookup | Insert/Erase | Memory Layout | Best For |
| :--- | :--- | :--- | :--- | :--- |
| `std::vector<T>` | $O(1)$ index | $O(1)$ amortized back | Contiguous heap | Default sequence (90% of cases!) |
| `std::array<T, N>` | $O(1)$ index | Fixed size | Stack / inline | Known compile-time size |
| `std::unordered_map` | $O(1)$ average | $O(1)$ average | Hash buckets | Fast key-value lookup |
| `std::map` | $O(\log n)$ | $O(\log n)$ | Balanced tree | Sorted keys / range queries |
| `std::unordered_set` | $O(1)$ average | $O(1)$ average | Hash buckets | Unique membership checks |

## Iterators & `<algorithm>`

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> nums = {5, 1, 9, 2, 7};
    nums.reserve(16);  // pre-allocate capacity -> avoids reallocations!

    std::sort(nums.begin(), nums.end());
    int total = std::accumulate(nums.begin(), nums.end(), 0);

    // Erase-remove idiom (or std::erase_if in C++20!)
    std::erase_if(nums, [](int x) { return x < 5; });

    std::cout << "Sum: " << total << ", Remaining: " << nums.size() << "\n";
}
```

## Watch Out: Iterator Invalidation & `map[key]` Auto-Insertion

1. When `vec.push_back(...)` exceeds `vec.capacity()`, `vector` allocates a bigger buffer and moves all elements—any old `&vec[0]` reference or iterator becomes **dangling**! Use `.reserve(n)` when you know the rough size upfront.
2. Checking `if (my_map["missing"] == 0)` **inserts `"missing": 0`** into `my_map`! Use `my_map.contains("missing")` (C++20) or `my_map.find("missing")` for read-only lookups.

## Practice

1. Benchmark reading `std::vector` vs `std::list` sums of 1,000,000 integers, or use `std::sort` + `std::unique` to deduplicate a vector.
2. Count word frequencies using `std::unordered_map<std::string, int>` and lookup safely with `.find()`.
3. Use `std::erase_if` (C++20) to remove all odd numbers from a `std::vector<int>`.
