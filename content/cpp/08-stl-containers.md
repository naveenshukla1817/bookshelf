---
title: "15. STL Containers"
order: 15
readTime: "4 min"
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

```diagram
{
  "type": "layers",
  "variant": "slots",
  "title": "std::vector Contiguous Buffer & Capacity",
  "caption": "Elements [0..3] are active (size = 4) inside a 6-slot contiguous heap buffer (capacity = 6). Pushing a 7th element reallocates and invalidates existing iterators.",
  "items": [
    { "label": "10", "sub": "[0]", "tone": "emerald" },
    { "label": "20", "sub": "[1]", "tone": "emerald" },
    { "label": "30", "sub": "[2]", "tone": "emerald" },
    { "label": "40", "sub": "[3]", "tone": "emerald" },
    { "label": "_", "sub": "spare", "tone": "amber" },
    { "label": "_", "sub": "spare", "tone": "amber" }
  ],
  "highlightRange": [0, 3],
  "pointersTop": [
    { "index": 0, "label": "data()", "tone": "accent" },
    { "index": 3, "label": "size=4", "tone": "emerald" },
    { "index": 5, "label": "cap=6", "tone": "amber" }
  ]
}
```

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

## Key Takeaways

- Default to `std::vector` for sequences: contiguous memory maximizes CPU cache locality and beats node-based `std::list` in almost every workload.
- Call `vec.reserve(n)` ahead of bulk `push_back` loops to avoid repeated heap reallocations and iterator invalidation.
- Choose `std::unordered_map` for $O(1)$ average key lookup and `std::map` when you need sorted keys or range queries.
- Never check key existence with `map[key]`; use `.contains(key)` (C++20) or `.find(key)` so missing keys are not silently inserted.

## Related Chapters

- [16. STL Part 2: Adapters, Tuples & Algorithms](/book/cpp/stl-part-2)
- [DSA: Big-O Time & Space Complexity](/book/dsa/01-big-o-complexity)
- [DSA: Sorting Algorithms](/book/dsa/11-sorting-algorithms)

## Practice

1. Benchmark reading `std::vector` vs `std::list` sums of 1,000,000 integers, or use `std::sort` + `std::unique` to deduplicate a vector.
2. Count word frequencies using `std::unordered_map<std::string, int>` and lookup safely with `.find()`.
3. Use `std::erase_if` (C++20) to remove all odd numbers from a `std::vector<int>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <vector>

void deduplicate(std::vector<int> &v) {
    std::sort(v.begin(), v.end());
    auto last = std::unique(v.begin(), v.end());
    v.erase(last, v.end());
}
```

`std::unique` only shifts consecutive duplicates to the front and returns the new logical end, so `.erase(last, v.end())` is required to shrink the vector.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

void count_words(const std::vector<std::string> &words, const std::string &query) {
    std::unordered_map<std::string, int> freq;
    for (const auto &w : words) ++freq[w];

    if (auto it = freq.find(query); it != freq.end()) {
        std::cout << query << ": " << it->second << "\n";
    } else {
        std::cout << query << ": 0\n";
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <vector>

void keep_evens(std::vector<int> &nums) {
    std::erase_if(nums, [](int x) { return x % 2 != 0; });
}
```

Note `x % 2 != 0` handles negative odd integers properly (unlike `x % 2 == 1`, which fails for `-3 % 2 == -1`).

</details>
