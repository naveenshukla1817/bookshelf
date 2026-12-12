---
title: "20. Rule of Zero/Five & Error Handling"
order: 20
readTime: "4 min"
level: "Advanced"
---

# Rule of Zero/Five & Error Handling

If you write a custom destructor `~Buffer()` for a class, why can copying `Buffer b = a;` suddenly cause a **double-free crash**—and how does the **Rule of Zero** let you dodge that headache altogether?

## The Mental Model: Compiler-Generated Copy Bugs vs. Pure RAII Composition

If a class has a raw owning pointer (`int *data_`) and a custom destructor `~Buffer()`, the compiler *still* generates a shallow-copy constructor (`b.data_ = a.data_`)! When both `a` and `b` leave scope, `delete[]` runs twice on the **same address**!

## Rule of Zero (Always Prefer This!)

Build classes out of standard RAII members (`std::vector`, `std::string`, `std::unique_ptr`). Write **zero** destructors, copy/move constructors, or assignment operators—the compiler generates all five safely!

```cpp
struct CleanBuffer {
    std::vector<int> data;  // automatically handles copy, move, and cleanup!
};
```

## Rule of Five (When Managing a Raw Resource Manually)

If you *must* write a custom destructor (wrapping a C library handle or custom buffer), explicitly define or `= delete` / `= default` all five special members—and mark move operations **`noexcept`** so `std::vector` moves elements instead of copying during growth!

```cpp
#include <cstddef>
#include <utility>

class RawBuffer {
    int *data_;
    std::size_t size_;
public:
    explicit RawBuffer(std::size_t n) : data_(new int[n]{}), size_(n) {}
    ~RawBuffer() { delete[] data_; }

    RawBuffer(const RawBuffer &) = delete;             // disallow expensive/unsafe copy
    RawBuffer &operator=(const RawBuffer &) = delete;

    RawBuffer(RawBuffer &&other) noexcept
        : data_(std::exchange(other.data_, nullptr)),
          size_(std::exchange(other.size_, 0)) {}

    RawBuffer &operator=(RawBuffer &&other) noexcept {
        if (this != &other) {
            delete[] data_;
            data_ = std::exchange(other.data_, nullptr);
            size_ = std::exchange(other.size_, 0);
        }
        return *this;
    }
};
```

```diagram
{
  "type": "flow",
  "title": "Rule of Five: Move Ownership Transfer Flow",
  "caption": "Instead of deep-copying N heap elements, a noexcept move constructor transfers ownership via std::exchange and leaves the source safely null for its destructor.",
  "nodes": [
    { "label": "Source RawBuffer", "sub": "data_=0x80, size=N", "tone": "default" },
    { "label": "std::move(src)", "sub": "Cast to rvalue ref", "tone": "amber" },
    { "label": "Move Ctor (noexcept)", "sub": "std::exchange ptr", "tone": "accent" },
    { "label": "Moved-From src", "sub": "data_=nullptr, safe", "tone": "emerald" }
  ],
  "edges": ["rvalue", "O(1) steal", "~Buffer() ok"]
}
```

## Exceptions & `std::variant`

- Catch exceptions **by `const &`** (`catch (const std::exception &e)`) to avoid slicing!
- Never let a destructor throw an exception—C++ immediately calls `std::terminate()` if an exception escapes during stack unwinding.

## Key Takeaways

- Follow the **Rule of Zero** whenever possible by composing classes from RAII members (`std::vector`, `std::string`, `std::unique_ptr`).
- If a class defines a custom destructor to manage a raw resource, apply the **Rule of Five** so copy and move semantics never double-free.
- Mark move constructors and move assignment operators `noexcept` so `std::vector` moves elements instead of copying during growth.
- Catch exceptions by `const &` to prevent slicing, and never allow exceptions to escape a destructor.

## Related Chapters

- [17. Smart Pointers & RAII](/book/cpp/09-smart-pointers)
- [19. Error Handling in Depth](/book/cpp/error-handling-depth)
- [09. Classes & Objects](/book/cpp/05-classes-objects)

## Practice

1. Convert a manual `int *` dynamic array class into a Rule-of-Zero class using `std::vector<int>`.
2. Trace what happens on self-assignment (`buf = std::move(buf);`) if `if (this != &other)` is omitted.
3. Use `std::variant<int, std::string>` to represent either a valid result or an error message without exceptions.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <cstddef>
#include <vector>

class IntArray {
    std::vector<int> data_;
public:
    explicit IntArray(std::size_t n) : data_(n, 0) {}
    int &operator[](std::size_t i) { return data_[i]; }
    std::size_t size() const { return data_.size(); }
    // Zero custom destructor, copy, or move ops needed!
};
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Without `if (this != &other)`, `delete[] data_;` frees the object's own buffer first, and `std::exchange(other.data_, nullptr)` then overwrites `this->data_` with `nullptr`—destroying the buffer's data and leaking or corrupting state on self-move.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>
#include <variant>

std::variant<int, std::string> safe_divide(int a, int b) {
    if (b == 0) return std::string("Division by zero");
    return a / b;
}

int main() {
    auto res = safe_divide(10, 0);
    if (auto *val = std::get_if<int>(&res)) std::cout << *val << "\n";
    else std::cout << "Error: " << std::get<std::string>(res) << "\n";
}
```

</details>
