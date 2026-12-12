---
title: "09. Classes & Objects"
order: 9
readTime: "4 min"
level: "Intermediate"
---

# Classes & Objects

Why is initializing class members inside the constructor body (`name = n;`) slower than using a `: name(n)` **member initializer list**—and how does a C++ destructor guarantee cleanup the instant a variable leaves `{ }`?

## The Mental Model: Deterministic Lifetime (RAII Foundation)

In Java/Python, objects wait around for a Garbage Collector. In C++, objects live deterministically: the **constructor** acquires/validates state when created, and the **destructor (`~ClassName`)** runs automatically the exact moment the object goes out of scope!

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

class Account {
private:
    std::string owner_;
    double balance_;

public:
    // Member initializer list builds members directly (no default-init + reassign!)
    Account(std::string owner, double initial = 0.0)
        : owner_(std::move(owner)), balance_(initial) {
        if (balance_ < 0) throw std::invalid_argument("Negative balance");
    }

    // `const` after method promises NOT to mutate members (required for const Account&)
    double balance() const { return balance_; }
    const std::string &owner() const { return owner_; }

    void deposit(double amount) {
        if (amount > 0) balance_ += amount;
    }

    ~Account() {
        // Destructor runs deterministically at scope exit
    }
};
```

## `struct` vs. `class` in C++

In C++, `struct` and `class` are almost identical—the **only** difference is default visibility (`struct` defaults to `public`, `class` defaults to `private`). Convention: use `struct` for plain data bundles and `class` when enforcing invariants!

## Watch Out: Initializer List Order & Missing `const` on Getters

1. Members always initialize in the **order declared inside the class**, NOT the order written in your initializer list! Keep both orders identical to prevent subtle bugs.
2. Forgetting `const` on read-only getters (`double balance() const`) prevents callers from calling `.balance()` on `const Account &acc` parameters!

## Key Takeaways

- Constructors establish class invariants using member initializer lists, constructing fields directly instead of default-initializing and reassigning them.
- Destructors (`~ClassName()`) execute deterministically when an object leaves scope, forming the backbone of RAII cleanup.
- Mark read-only member functions `const` so they can be called on `const T&` parameters, and declare single-argument constructors `explicit` to prevent unintended implicit conversions.
- Class members always initialize in their declaration order inside the class body, regardless of the order listed in the constructor initializer list.

## Related Chapters

- [10. Classes Part 2: Operators, Static & Friends](/book/cpp/classes-part-2)
- [17. Smart Pointers & RAII](/book/cpp/09-smart-pointers)
- [20. Rule of Zero/Five & Error Handling](/book/cpp/11-rule-of-five-exceptions)

## Practice

1. Build a `Rectangle` class with `private` `width_`, `height_`, a member initializer list, and `const` `area()` / `perimeter()` methods.
2. Add `explicit` to a single-argument constructor (`explicit Timer(int seconds)`) and test how it stops accidental implicit conversions like `Timer t = 5;`.
3. Create a `ScopeLogger` class whose constructor prints `"Enter"` and destructor prints `"Exit"` to watch deterministic scope cleanup.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
class Rectangle {
    double width_;
    double height_;
public:
    Rectangle(double w, double h) : width_(w), height_(h) {}
    double area() const { return width_ * height_; }
    double perimeter() const { return 2.0 * (width_ + height_); }
};
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
class Timer {
    int seconds_;
public:
    explicit Timer(int seconds) : seconds_(seconds) {}
};

// Timer t1 = 5;  // Compile error: implicit conversion blocked by `explicit`
Timer t2(5);      // OK: direct initialization
Timer t3{5};      // OK: direct brace initialization
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iostream>

class ScopeLogger {
public:
    ScopeLogger() { std::cout << "Enter\n"; }
    ~ScopeLogger() { std::cout << "Exit\n"; }
};

int main() {
    {
        ScopeLogger log;
        std::cout << "Inside block\n";
    }  // prints "Exit" deterministically here before main continues
}
```

</details>
