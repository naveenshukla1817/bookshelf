---
title: "09. Classes & Objects"
order: 9
readTime: "12 min"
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

## Practice

1. Build a `Rectangle` class with `private` `width_`, `height_`, a member initializer list, and `const` `area()` / `perimeter()` methods.
2. Add `explicit` to a single-argument constructor (`explicit Timer(int seconds)`) and test how it stops accidental implicit conversions like `Timer t = 5;`.
3. Create a `ScopeLogger` class whose constructor prints `"Enter"` and destructor prints `"Exit"` to watch deterministic scope cleanup.
