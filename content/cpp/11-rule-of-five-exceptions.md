---
title: "20. Rule of Zero/Five & Error Handling"
order: 20
readTime: "11 min"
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

## Exceptions & `std::variant`

- Catch exceptions **by `const &`** (`catch (const std::exception &e)`) to avoid slicing!
- Never let a destructor throw an exception—C++ immediately calls `std::terminate()` if an exception escapes during stack unwinding.

## Practice

1. Convert a manual `int *` dynamic array class into a Rule-of-Zero class using `std::vector<int>`.
2. Trace what happens on self-assignment (`buf = std::move(buf);`) if `if (this != &other)` is omitted.
3. Use `std::variant<int, std::string>` to represent either a valid result or an error message without exceptions.
