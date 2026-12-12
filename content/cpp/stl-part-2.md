---
title: "16. STL Part 2: Adapters, Tuples & Algorithms"
order: 16
readTime: "5 min"
level: "Intermediate"
---

# STL Part 2: Adapters, Tuples & Algorithms

Why can't you pass a `std::list` iterator into `std::sort`—and how do container adapters (`stack`, `queue`, `priority_queue`), `std::tuple`, and `<algorithm>` eliminate hand-written loops?

## The Mental Model: Containers, Iterators, and Algorithms Decoupled

The STL doesn't put `.sort()` on every container. Instead, **iterators** act as the universal glue between containers and `<algorithm>` functions—letting one `std::find_if` work across `vector`, `deque`, `set`, and raw arrays!

## Sets, Deques, and Container Adapters

| Type | Behavior | Underlying Default |
| :--- | :--- | :--- |
| `std::set<T>` | Unique sorted elements, $O(\log n)$ | Red-black tree |
| `std::deque<T>` | Fast push/pop at **both** ends | Chunked blocks |
| `std::stack<T>` | LIFO (`push`, `pop`, `top`) | Wraps `std::deque` |
| `std::queue<T>` | FIFO (`push`, `pop`, `front`) | Wraps `std::deque` |
| `std::priority_queue<T>` | Max-heap (`top` = largest) | Wraps `std::vector` |

```cpp
#include <iostream>
#include <queue>
#include <set>

int main() {
    std::set<int> unique_ids = {30, 10, 20, 10};  // {10, 20, 30}
    std::priority_queue<int> pq;
    for (int id : unique_ids) pq.push(id);
    std::cout << "Highest priority: " << pq.top() << "\n";  // 30
}
```

## `std::pair`, `std::tuple`, and `<algorithm>`

Use `std::pair` or `std::tuple` with C++17 structured bindings, and compose `<algorithm>` calls instead of raw loops:

```cpp
#include <algorithm>
#include <iostream>
#include <tuple>
#include <vector>

int main() {
    auto [id, name, score] = std::tuple{7, std::string("C++"), 99.5};

    std::vector<int> vals = {1, 2, 3, 4, 5, 6};
    std::vector<int> doubled(vals.size());
    std::transform(vals.begin(), vals.end(), doubled.begin(),
                   [](int x) { return x * 2; });

    auto it = std::find_if(doubled.begin(), doubled.end(),
                           [](int x) { return x > 7; });
    if (it != doubled.end()) std::cout << "First > 7: " << *it << "\n";  // 8

    // Partition evens before odds (not necessarily sorted)
    std::partition(vals.begin(), vals.end(), [](int x) { return x % 2 == 0; });
}
```

## Iterator Categories Explained

```diagram
{
  "type": "flow",
  "title": "STL Iterators & Algorithms Pipeline",
  "caption": "Iterators decouple containers from <algorithm>: an algorithm checks the container's iterator category at compile time so one generic function works across many containers.",
  "nodes": [
    { "label": "Container", "sub": "vector / deque / set", "tone": "default" },
    { "label": "Iterators", "sub": ".begin() to .end()", "tone": "accent" },
    { "label": "Iterator Category", "sub": "RandomAccess / Bidir", "tone": "amber" },
    { "label": "<algorithm>", "sub": "sort, find_if, copy", "tone": "emerald" }
  ],
  "edges": ["exposes", "checks tag", "decoupled"]
}
```

- **Input / Output**: single-pass read/write (`istream_iterator`).
- **Forward**: multi-pass forward (`std::forward_list`, `unordered_map`).
- **Bidirectional**: `--it` and `++it` (`std::list`, `std::set`, `std::map`).
- **Random Access / Contiguous**: `it + 5`, `it[k]` (`std::vector`, `std::deque`, `std::array`). `std::sort` **requires** Random Access iterators (use `list.sort()` for `std::list`).

## Watch Out: Calling `top()` or `front()` on an Empty Adapter

`std::stack::top()`, `std::queue::front()`, and `std::priority_queue::top()` do **not** throw when empty—they cause Undefined Behavior! Always check `if (!q.empty())` first, and remember `.pop()` returns `void`.

## Key Takeaways

- Iterators decouple containers from `<algorithm>`, letting algorithms like `std::find_if` and `std::transform` work uniformly across container types.
- `std::sort` requires Random Access iterators (`std::vector`, `std::deque`, `std::array`); bidirectional containers like `std::list` provide their own `.sort()` method.
- Container adapters (`stack`, `queue`, `priority_queue`) wrap `deque` or `vector` to enforce LIFO, FIFO, or heap ordering.
- Always verify `!adapter.empty()` before calling `.top()` or `.front()`, because accessing an empty adapter is Undefined Behavior.

## Related Chapters

- [15. STL Containers](/book/cpp/08-stl-containers)
- [14. Lambdas & Callables](/book/cpp/lambdas-callables)
- [DSA: Sorting Algorithms](/book/dsa/11-sorting-algorithms)

## Practice

1. Use a `std::priority_queue<int, std::vector<int>, std::greater<int>>` to build a **min-heap** and pop elements in ascending order.
2. Write a function returning `std::tuple<int, int, double>` (min, max, avg) for a `std::vector<int>` and unpack it with `auto [mn, mx, avg] = ...`.
3. Use `std::partition` to move all negative numbers to the front of a `std::vector<int>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> min_pq;
    for (int x : {40, 10, 30, 20}) min_pq.push(x);
    while (!min_pq.empty()) {
        std::cout << min_pq.top() << " ";  // 10 20 30 40
        min_pq.pop();
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <numeric>
#include <tuple>
#include <vector>

std::tuple<int, int, double> stats(const std::vector<int> &v) {
    auto [mn, mx] = std::minmax_element(v.begin(), v.end());
    double avg = std::accumulate(v.begin(), v.end(), 0.0) / static_cast<double>(v.size());
    return {*mn, *mx, avg};
}
// Unpack with: auto [mn, mx, avg] = stats(nums);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <vector>

void negatives_first(std::vector<int> &nums) {
    std::partition(nums.begin(), nums.end(), [](int x) { return x < 0; });
}
```

`std::partition` runs in $O(n)$ time and places every element satisfying `x < 0` before all non-negative elements.

</details>
