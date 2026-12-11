---
title: "14. Lambdas & Callables"
order: 14
readTime: "11 min"
level: "Intermediate"
---

# Lambdas & Callables

Why can capturing `[&]` in a lambda that outlives the current function cause a silent crash—and how does `std::function` let you store *any* function, functor, or lambda inside a single variable?

## The Mental Model: Inline Anonymous Functors

Under the hood, a C++ lambda `[capture](params) { body }` isn't magic—the compiler generates an anonymous **function object (functor)** struct with `operator()` and stores any captured variables as member fields!

## Lambda Capture Modes (`[=]`, `[&]`, `[this]`, Init-Captures)

| Capture | Meaning | Risk / Note |
| :--- | :--- | :--- |
| `[]` | Capture nothing | Stateless; even converts to a C function pointer |
| `[=]` | Capture used locals **by value** | Copies values; add `mutable` to modify copies |
| `[&]` | Capture used locals **by reference** | Fast, zero-copy, but dangles if lambda outlives scope! |
| `[x, &y]` | Explicit mix (recommended) | Clear, prevents accidental reference capture |
| `[ptr = std::move(p)]` | C++14 **init-capture** | Moves move-only types (`unique_ptr`) into lambda |

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int threshold = 10;
    std::vector<int> nums = {4, 12, 7, 25};

    // Capture `threshold` explicitly by value
    auto count = std::count_if(nums.begin(), nums.end(),
        [threshold](int n) { return n > threshold; });

    std::cout << "Above threshold: " << count << "\n";  // 2
}
```

## Functors and `std::function`

Every lambda has its own unique, unnameable compiler type. When you need to store callbacks in a `std::vector` or pass them across non-template APIs, wrap them in `std::function<Return(Args...)>` from `<functional>`:

```cpp
#include <functional>
#include <iostream>
#include <vector>

struct Multiplier {
    int factor;
    int operator()(int x) const { return x * factor; }  // functor!
};

int main() {
    std::vector<std::function<int(int)>> pipeline;
    pipeline.push_back(Multiplier{3});
    pipeline.push_back([](int x) { return x + 1; });

    int val = 5;
    for (const auto &fn : pipeline) val = fn(val);
    std::cout << val << "\n";  // (5 * 3) + 1 = 16
}
```

## Watch Out: Dangling `[&]` Captures

Never return a lambda that captures local variables by `[&]` (or `[this]` if the object may be destroyed) to run later—like in a callback queue or thread! When the function exits, those references point to dead stack frames. Prefer explicit value captures `[x]` or init-captures.

## Practice

1. Write a lambda with `[=]` and `mutable` to act as a stateful counter, and verify the outer variable stays unchanged.
2. Sort a `std::vector<std::string>` by string length using `std::sort` and a stateless lambda `[]`.
3. Store three different callables (a free function, a functor struct, and a lambda) inside a `std::vector<std::function<void()>>` and invoke them in a loop.
