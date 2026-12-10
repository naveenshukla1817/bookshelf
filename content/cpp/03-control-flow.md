---
title: "03. Control Flow & Range-Based Loops"
order: 3
readTime: "9 min"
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

## Practice

1. Loop over a `std::vector<std::string>` with `const auto &` to find the longest string.
2. Double every element in a `std::vector<int>` in place using `auto &`.
3. Use `if (auto pos = text.find("C++"); pos != std::string::npos)` to check substring presence cleanly.
