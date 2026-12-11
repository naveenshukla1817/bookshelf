---
title: "23. Chrono, Random & Filesystem"
order: 23
readTime: "11 min"
level: "Advanced"
---

# Chrono, Random & Filesystem

Why does C's classic `rand() % 100` produce biased, predictable numbers—and how do `<chrono>`, `<random>`, and `<filesystem>` replace fragile C/OS hacks with portable standard C++?

## The Mental Model: Strongly Typed Time, Uniform Randomness, Portable Paths

Modern C++ ships batteries-included utilities so you don't mix up milliseconds with seconds, skew random distributions with `%`, or hardcode `/` vs `\` path separators.

## Benchmarking & Durations With `<chrono>`

`<chrono>` makes units part of the type system—you can't accidentally add seconds to nanoseconds without an explicit conversion!

```cpp
#include <chrono>
#include <iostream>
#include <thread>

int main() {
    using namespace std::chrono_literals;
    auto start = std::chrono::steady_clock::now();  // monotonic: never jumps backward!

    std::this_thread::sleep_for(25ms);

    auto elapsed = std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::steady_clock::now() - start);
    std::cout << "Took " << elapsed.count() << " ms\n";
}
```

Use `steady_clock` for timing/benchmarks and `system_clock` for wall-clock calendar timestamps.

## High-Quality Randomness With `<random>`

`rand()` has terrible statistical properties and `rand() % N` introduces modulo bias. Separate your **engine** (`std::mt19937`) from your **distribution** (`std::uniform_int_distribution`):

```cpp
#include <iostream>
#include <random>

int main() {
    std::random_device rd;          // hardware/OS entropy seed
    std::mt19937 gen(rd());         // Mersenne Twister engine
    std::uniform_int_distribution<int> die(1, 6);

    for (int i = 0; i < 5; ++i) std::cout << die(gen) << " ";
    std::cout << "\n";
}
```

## Portable Directories & Paths With `std::filesystem`

`std::filesystem` (C++17) handles path joining with `/`, file sizes, extensions, and directory traversal across Windows, macOS, and Linux:

```cpp
#include <filesystem>
#include <iostream>

namespace fs = std::filesystem;

int main() {
    fs::path dir = fs::current_path() / "logs";
    fs::create_directories(dir);

    for (const auto &entry : fs::directory_iterator(fs::current_path())) {
        if (entry.is_regular_file()) {
            std::cout << entry.path().filename() << " ("
                      << entry.file_size() << " bytes)\n";
        }
    }
}
```

## Watch Out: Seeding `mt19937` Inside a Loop & Using `system_clock` for Benchmarks

1. Never recreate `std::mt19937 gen(rd());` inside a hot loop—create it **once** and reuse it across draws!
2. Never benchmark with `system_clock`: NTP clock syncs can jump backward and produce negative durations. Always benchmark with `steady_clock`.

## Practice

1. Benchmark sorting 100,000 random integers using `std::chrono::steady_clock` and print the duration in microseconds.
2. Simulate 1,000 rolls of two 6-sided dice using `std::mt19937` + `std::uniform_int_distribution<int>(1, 6)` and count how often `7` appears.
3. Write a program using `std::filesystem::recursive_directory_iterator` to list all `.cpp` files in the current directory tree.
