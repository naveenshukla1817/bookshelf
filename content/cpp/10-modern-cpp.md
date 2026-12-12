---
title: "18. Modern C++ Features"
order: 18
readTime: "4 min"
level: "Advanced"
---

# Modern C++ Features

How does `std::move` turn an expensive 100 MB string copy into a 3-pointer swap—and how do `std::optional` and `std::string_view` prevent both null bugs and wasted string allocations?

## The Mental Model: Express Intent, Avoid Unnecessary Copies

Modern C++ (C++11 → C++17) gives you concise inline **lambdas**, **move semantics** (stealing internal buffers from temporaries), **structured bindings**, and zero-allocation **views**.

## Lambdas & Move Semantics (`std::move`)

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> words = {"cpp", "python", "c", "javascript"};

    // Lambda with capture `[&min_len]`
    std::size_t min_len = 3;
    std::sort(words.begin(), words.end(), [](const std::string &a, const std::string &b) {
        return a.size() < b.size();
    });

    // Move semantics: transfers ownership of heap buffer instead of copying!
    std::string big = "very large payload...";
    std::string moved = std::move(big);  // `big` is now valid-but-unspecified (empty)
}
```

## Structured Bindings, `std::optional` & `std::string_view` (C++17)

```cpp
#include <map>
#include <optional>
#include <string_view>

std::optional<double> safe_div(double a, double b) {
    if (b == 0.0) return std::nullopt;
    return a / b;
}

// Pass string_view by VALUE: accepts literals, std::string, substrings with ZERO heap alloc!
bool starts_with_code(std::string_view sv) {
    return sv.starts_with("Code");  // C++20
}

void print_map(const std::map<std::string, int> &ages) {
    for (const auto &[name, age] : ages) {  // structured binding!
        std::cout << name << ": " << age << "\n";
    }
}
```

## Watch Out: Dangling `std::string_view` & `[=]` Capturing `this`

1. `std::string_view` does **NOT own** memory! Never return a `string_view` pointing to a local `std::string` that dies on return.
2. Never access a variable after `std::move(x)` assuming it kept its old value—only reassign or destroy it.

## Key Takeaways

- `std::move` casts an object to an rvalue so move constructors can steal internal heap pointers in $O(1)$ instead of deep-copying buffers.
- `std::optional<T>` makes "no value" explicit in the return type, replacing magic sentinel integers (`-1`) or nullable raw pointers.
- Pass `std::string_view` by value for read-only string parameters so literals, `std::string`, and substrings bind with zero heap allocations.
- Structured bindings (`const auto &[k, v]`) unpack pairs, tuples, and structs cleanly without `.first` / `.second` noise.

## Related Chapters

- [14. Lambdas & Callables](/book/cpp/lambdas-callables)
- [20. Rule of Zero/Five & Error Handling](/book/cpp/11-rule-of-five-exceptions)
- [25. C++20/23 Extras](/book/cpp/cpp20-23-extras)

## Practice

1. Sort a vector of structs by score descending using a lambda comparator.
2. Write `std::optional<int> parse_positive(std::string_view s)` and handle both present and `nullopt` results cleanly with `.value_or(-1)`.
3. Iterate over a `std::unordered_map<std::string, int>` using structured bindings `const auto &[key, count]`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <string>
#include <vector>

struct Player { std::string name; int score; };

void sort_desc(std::vector<Player> &players) {
    std::sort(players.begin(), players.end(), [](const Player &a, const Player &b) {
        return a.score > b.score;
    });
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <charconv>
#include <iostream>
#include <optional>
#include <string_view>

std::optional<int> parse_positive(std::string_view s) {
    int val = 0;
    auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), val);
    if (ec == std::errc{} && ptr == s.data() + s.size() && val > 0) return val;
    return std::nullopt;
}

int main() {
    std::cout << parse_positive("42").value_or(-1) << "\n";   // 42
    std::cout << parse_positive("-5").value_or(-1) << "\n";   // -1
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>
#include <unordered_map>

void print_counts(const std::unordered_map<std::string, int> &counts) {
    for (const auto &[key, count] : counts) {
        std::cout << key << " -> " << count << "\n";
    }
}
```

</details>
