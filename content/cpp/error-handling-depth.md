---
title: "19. Error Handling in Depth"
order: 19
readTime: "5 min"
level: "Advanced"
---

# Error Handling in Depth

Why can throwing an exception halfway through `push_back` leave your object corrupted unless you design for the **strong exception guarantee**—and when should you skip exceptions completely in favor of `std::variant` or C++23 `std::expected`?

## The Mental Model: Exception Guarantees vs. Explicit Error Values

Exceptions let errors jump straight from deep call stacks to a `try / catch` boundary, while value-based errors (`std::variant` / `std::expected`) make failure part of the **function's return type** with zero stack-unwinding overhead.

## `noexcept` and the Three Exception-Safety Guarantees

| Guarantee | Promise If an Exception Is Thrown | Example |
| :--- | :--- | :--- |
| **Basic** | No leaks; invariants remain valid, state may have changed | Standard container partial update |
| **Strong** | Commit-or-rollback: state stays **identical** to before call | Copy-and-swap assignment |
| **Nothrow (`noexcept`)** | Guaranteed **never** to throw | Destructors, `swap`, move ops |

```cpp
#include <stdexcept>
#include <utility>
#include <vector>

class Ledger {
    std::vector<int> entries_;
public:
    void swap(Ledger &other) noexcept {
        entries_.swap(other.entries_);
    }

    // Strong exception safety: build temp copy first, then nothrow swap!
    void replace_all(const std::vector<int> &next) {
        std::vector<int> copy = next;  // might throw std::bad_alloc here
        entries_.swap(copy);           // noexcept: commit cannot fail!
    }
};
```

Marking move constructors `noexcept` is critical: `std::vector` refuses to move elements during reallocation unless the move constructor is `noexcept`, falling back to slow copies to preserve the strong guarantee!

## Non-Throwing Errors: `std::variant` & C++23 `std::expected`

When failure is common (parsing user input, network timeouts), encode errors directly in the return type:

```cpp
#include <expected>  // C++23 (or use std::variant<int, std::string> in C++17)
#include <iostream>
#include <string>

std::expected<int, std::string> parse_port(const std::string &s) {
    try {
        int p = std::stoi(s);
        if (p < 1 || p > 65535) return std::unexpected("Port out of range");
        return p;
    } catch (...) {
        return std::unexpected("Not a valid integer");
    }
}

int main() {
    auto res = parse_port("8080");
    if (res) std::cout << "Port: " << *res << "\n";
    else     std::cerr << "Error: " << res.error() << "\n";
}
```

## Watch Out: Lying With `noexcept` & Empty `catch (...)`

1. If a function marked `noexcept` throws anyway, C++ skips `catch` blocks and immediately calls `std::terminate()`!
2. Avoid silent `catch (...) {}` blocks that swallow bugs—either handle/log the exception or rethrow it with `throw;`.

## Key Takeaways

- Understand the three exception-safety guarantees: **Basic** (no leaks), **Strong** (commit-or-rollback), and **Nothrow** (`noexcept`).
- Mark `swap` and move operations `noexcept` so standard containers can move elements safely during reallocation instead of copying.
- Use `std::variant<T, Error>` (C++17) or `std::expected<T, E>` (C++23) for expected, frequent failures like input parsing.
- Never let a `noexcept` function throw or write empty `catch (...) {}` blocks that hide bugs.

## Related Chapters

- [20. Rule of Zero/Five & Error Handling](/book/cpp/11-rule-of-five-exceptions)
- [18. Modern C++ Features](/book/cpp/10-modern-cpp)
- [24. Testing & Debugging C++](/book/cpp/testing-debugging)

## Practice

1. Implement a `try / catch` hierarchy catching `const std::out_of_range &` before `const std::exception &` and see why order matters.
2. Write a `divide(double a, double b)` returning `std::variant<double, std::string>` and inspect it with `std::holds_alternative` or `std::visit`.
3. Add a `noexcept` swap + copy-and-swap `replace_all` method to a class holding two `std::vector` members.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    try {
        std::vector<int> v = {1, 2};
        std::cout << v.at(5) << "\n";
    } catch (const std::out_of_range &e) {
        std::cout << "Bounds error: " << e.what() << "\n";
    } catch (const std::exception &e) {
        std::cout << "General error: " << e.what() << "\n";
    }
}
```

Because `std::out_of_range` derives from `std::exception`, putting `catch (const std::exception &)` first would intercept all `out_of_range` exceptions and make the specific handler unreachable.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>
#include <variant>

std::variant<double, std::string> divide(double a, double b) {
    if (b == 0.0) return std::string("Cannot divide by zero");
    return a / b;
}

int main() {
    auto res = divide(9.0, 2.0);
    if (std::holds_alternative<double>(res)) {
        std::cout << std::get<double>(res) << "\n";
    } else {
        std::cout << "Error: " << std::get<std::string>(res) << "\n";
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <vector>

class DualBuffer {
    std::vector<int> a_, b_;
public:
    void swap(DualBuffer &other) noexcept {
        a_.swap(other.a_);
        b_.swap(other.b_);
    }

    void replace_all(const std::vector<int> &na, const std::vector<int> &nb) {
        DualBuffer tmp;
        tmp.a_ = na;  // allocations may throw before mutating *this
        tmp.b_ = nb;
        swap(tmp);    // noexcept commit!
    }
};
```

</details>
