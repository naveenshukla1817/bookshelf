---
title: "19. Error Handling in Depth"
order: 19
readTime: "12 min"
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

## Practice

1. Implement a `try / catch` hierarchy catching `const std::out_of_range &` before `const std::exception &` and see why order matters.
2. Write a `divide(double a, double b)` returning `std::variant<double, std::string>` and inspect it with `std::holds_alternative` or `std::visit`.
3. Add a `noexcept` swap + copy-and-swap `replace_all` method to a class holding two `std::vector` members.
