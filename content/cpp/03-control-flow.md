---
title: "05. Control Flow & Range-Based Loops"
order: 5
readTime: "3 min"
level: "Beginner"
---

# Control Flow & Range-Based Loops

Why does writing `for (auto item : items)` secretly copy every element in your vector on every iteration—and what single `&` turns it into zero-copy C++?

## The Mental Model: Range Loops Without Index Mistakes

C++11 introduced range-based `for` loops so you never hit off-by-one `i <= size` bugs, and C++17 added `if` with an **initializer** so temporary lookup variables don't leak into the surrounding scope.

## Range-Based `for` Loops (`const auto &` vs. `auto &`)

```cpp
#include <iostream>
#include <vector>
#include <string>

int main() {
    std::vector<std::string> books = {"Python", "HTML", "C++"};

    // Read-only without copying each string:
    for (const auto &title : books) {
        std::cout << title << "\n";
    }

    // Mutate elements in place using `auto &`:
    std::vector<int> scores = {10, 20, 30};
    for (auto &s : scores) {
        s += 5;
    }
}
```

## `if` and `switch` With Initializers (C++17)

Keep lookup results scoped tightly to the `if / else` block where they belong:

```cpp
#include <map>
#include <string>
#include <iostream>

int main() {
    std::map<std::string, int> chapters = {{"cpp", 12}, {"python", 12}};

    if (auto it = chapters.find("cpp"); it != chapters.end()) {
        std::cout << "Found chapters: " << it->second << "\n";
    } else {
        std::cout << "Not found\n";
    }
    // `it` does NOT pollute outer scope here!
}
```

## Watch Out: Unsigned `size()` Subtraction Underflow

`vec.size()` returns an **unsigned** `std::size_t`! Writing `for (size_t i = vec.size() - 1; i >= 0; --i)` creates an **infinite loop** because `0 - 1` wraps around to `18446744073709551615`! In C++20, use `std::ssize(vec)` or range views (`std::views::reverse`).

## Key Takeaways

- Use `for (const auto &item : container)` for read-only iteration so large elements like `std::string` are never copied on each step.
- Use `for (auto &item : container)` when you need to modify container elements in place.
- C++17 `if (init; cond)` keeps lookup iterators and status values tightly scoped to the `if / else` block.
- Watch out for unsigned `std::size_t` underflow when counting backward (`0 - 1` wraps around); prefer `std::ssize(vec)` or `std::views::reverse` in C++20.

## Related Chapters

- [02. Operators & Basic Control Flow](/book/cpp/operators-control-flow)
- [15. STL Containers](/book/cpp/08-stl-containers)
- [18. Modern C++ Features](/book/cpp/10-modern-cpp)

## Practice

1. Loop over a `std::vector<std::string>` with `const auto &` to find the longest string.
2. Double every element in a `std::vector<int>` in place using `auto &`.
3. Use `if (auto pos = text.find("C++"); pos != std::string::npos)` to check substring presence cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <string>
#include <vector>

std::string longest_word(const std::vector<std::string> &words) {
    std::string best;
    for (const auto &w : words) {
        if (w.size() > best.size()) best = w;
    }
    return best;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <vector>

void double_all(std::vector<int> &nums) {
    for (auto &x : nums) {
        x *= 2;
    }
}
```

Using `auto &` binds `x` as a reference to each vector element rather than a temporary copy.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>

void check_cpp(const std::string &text) {
    if (auto pos = text.find("C++"); pos != std::string::npos) {
        std::cout << "Found at index " << pos << "\n";
    } else {
        std::cout << "Not found\n";
    }
}
```

`pos` stays strictly inside the `if / else` scope and does not leak into the rest of the function.

</details>
