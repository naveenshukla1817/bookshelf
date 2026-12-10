---
title: "12. Multithreading & C++20 Features"
order: 12
readTime: "12 min"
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

## Practice

1. Launch two `std::jthread` workers that safely push partial results into a shared `std::vector<int>` guarded by `std::mutex` + `std::scoped_lock`.
2. Write a concept `Numeric` accepting `std::integral<T> || std::floating_point<T>` and use it on an `average` template.
3. Build a lazy `std::views::filter` + `std::views::take(5)` pipeline over `std::views::iota(1)` to print the squares of the first 5 multiples of 3.
