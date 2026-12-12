---
title: "22. Multithreading & C++20 Features"
order: 22
readTime: "4 min"
level: "Advanced"
---

# Multithreading & C++20 Features

Why does forgetting `.join()` on a single `std::thread` terminate your entire program with a crash—and how do C++20 `jthread`, `concepts`, `ranges`, and `span` make concurrent generic C++ clean and safe?

## The Mental Model: RAII Threads + Readable Compile-Time Contracts

C++20 upgrades both concurrency and generic programming:
- **`std::jthread`** joins automatically in its destructor (fixing classic `std::thread` termination crashes!).
- **`std::scoped_lock`** locks one or more mutexes deadlock-free and unlocks automatically at scope exit.
- **`concepts` & `ranges`** turn unreadable template soup into clean, composable pipelines.

## Safe Multithreading With `<thread>` & `<mutex>`

```cpp
#include <iostream>
#include <mutex>
#include <thread>

std::mutex mtx;
int counter = 0;

void worker(int steps) {
    for (int i = 0; i < steps; ++i) {
        std::scoped_lock lock(mtx);  // RAII lock: unlocks even on exception!
        ++counter;
    }
}

int main() {
    {
        std::jthread t1(worker, 5000);
        std::jthread t2(worker, 5000);
    }  // t1 and t2 join automatically right here!
    std::cout << "Final count: " << counter << "\n";  // 10000
}
```

## C++20 `concepts`, `std::ranges`, and `std::span`

```cpp
#include <concepts>
#include <iostream>
#include <ranges>
#include <span>
#include <vector>

template <std::integral T>
T gcd_euclid(T a, T b) {
    return b == 0 ? a : gcd_euclid(b, a % b);
}

// std::span accepts vector, std::array, or C-array with ZERO copies!
void print_even_squares(std::span<const int> nums) {
    auto view = nums
        | std::views::filter([](int x) { return x % 2 == 0; })
        | std::views::transform([](int x) { return x * x; });

    for (int val : view) std::cout << val << " ";
    std::cout << "\n";
}
```

## Watch Out: Deadlocks & Data Races

1. Locking `mutexA` then `mutexB` in Thread 1 while Thread 2 locks `mutexB` then `mutexA` deadlocks forever! Always pass both to `std::scoped_lock lock(mutexA, mutexB)` so C++ prevents deadlock automatically.
2. Never pass a `std::span` or reference into a detached/background thread unless you guarantee the underlying buffer outlives the thread.

## Key Takeaways

- `std::jthread` (C++20) joins automatically on destruction, preventing accidental `std::terminate()` crashes caused by forgotten `.join()` calls.
- Guard shared mutable state with `std::scoped_lock`, which locks multiple mutexes safely without deadlock and unlocks on scope exit.
- C++20 `concepts` constrain template parameters with clear compile-time diagnostics instead of deeply nested SFINAE errors.
- `std::ranges` views compose lazily without intermediate allocations, and `std::span` offers a zero-copy view over contiguous memory.

## Related Chapters

- [21. Threads Basics](/book/cpp/threads-basics)
- [13. Templates](/book/cpp/07-templates)
- [25. C++20/23 Extras](/book/cpp/cpp20-23-extras)

## Practice

1. Launch two `std::jthread` workers that safely push partial results into a shared `std::vector<int>` guarded by `std::mutex` + `std::scoped_lock`.
2. Write a concept `Numeric` accepting `std::integral<T> || std::floating_point<T>` and use it on an `average` template.
3. Build a lazy `std::views::filter` + `std::views::take(5)` pipeline over `std::views::iota(1)` to print the squares of the first 5 multiples of 3.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <mutex>
#include <thread>
#include <vector>

int main() {
    std::mutex mtx;
    std::vector<int> out;
    auto push_range = [&](int start, int end) {
        for (int i = start; i < end; ++i) {
            std::scoped_lock lock(mtx);
            out.push_back(i);
        }
    };
    {
        std::jthread t1(push_range, 0, 5);
        std::jthread t2(push_range, 5, 10);
    }  // both threads join automatically here
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <concepts>
#include <span>

template <typename T>
concept Numeric = std::integral<T> || std::floating_point<T>;

template <Numeric T>
double average(std::span<const T> vals) {
    if (vals.empty()) return 0.0;
    double sum = 0.0;
    for (T x : vals) sum += static_cast<double>(x);
    return sum / static_cast<double>(vals.size());
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <ranges>

int main() {
    auto view = std::views::iota(1)
        | std::views::filter([](int x) { return x % 3 == 0; })
        | std::views::take(5)
        | std::views::transform([](int x) { return x * x; });

    for (int v : view) std::cout << v << " ";  // 9 36 81 144 225
    std::cout << "\n";
}
```

</details>
