---
title: "21. Threads Basics"
order: 21
readTime: "12 min"
level: "Advanced"
---

# Threads Basics

Why can incrementing a plain `int counter` across two threads lose thousands of updates—and how do `std::atomic`, `std::future`, and `std::condition_variable` coordinate work safely without busy-waiting?

## The Mental Model: Independent Execution Timelines Sharing Memory

Threads inside one process share the same heap and globals. Without synchronization, two threads reading and writing the same address create a **data race** (Undefined Behavior). You have three clean tools: `std::atomic` for lock-free counters, `std::async`/`std::future` for returning values, and `std::condition_variable` for signaling events.

## Launching `std::thread` vs. `std::async` / `std::future`

`std::thread` runs a void callable and requires `.join()` (or `.detach()`). When you want a **return value** or exception propagated back from a background task, `std::async` + `std::future` is cleaner:

```cpp
#include <future>
#include <iostream>
#include <numeric>
#include <thread>
#include <vector>

int main() {
    std::vector<int> data(1000, 2);

    // Run asynchronously and collect the return value via std::future
    std::future<int> fut = std::async(std::launch::async, [&data]() {
        return std::accumulate(data.begin(), data.end(), 0);
    });

    std::cout << "Sum: " << fut.get() << "\n";  // waits until ready -> 2000
}
```

## Lock-Free Counters With `std::atomic`

For simple flags and counters, `std::atomic<T>` avoids mutex overhead completely:

```cpp
#include <atomic>
#include <iostream>
#include <thread>

int main() {
    std::atomic<int> hits{0};
    auto work = [&hits]() {
        for (int i = 0; i < 10'000; ++i) hits.fetch_add(1, std::memory_order_relaxed);
    };

    std::thread t1(work), t2(work);
    t1.join();
    t2.join();
    std::cout << "Hits: " << hits.load() << "\n";  // always 20000
}
```

## Producer/Consumer Signaling With `std::condition_variable`

Never spin in a `while (!ready) {}` loop burning 100% CPU! Put the consumer thread to sleep until notified:

```cpp
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex mtx;
std::condition_variable cv;
bool ready = false;

void consumer() {
    std::unique_lock<std::mutex> lock(mtx);
    cv.wait(lock, [] { return ready; });  // predicate guards against spurious wakeups!
    std::cout << "Consumer proceeding!\n";
}
```

## Watch Out: Spurious Wakeups & Missing `.join()`

1. Always pass a predicate lambda (`cv.wait(lock, [] { return ready; })`) to `condition_variable::wait`—OS threads can wake up spuriously even before `notify_one()` is called.
2. Always `.join()` every `std::thread` on all code paths (including exceptions), or use C++20 `std::jthread`.

## Practice

1. Launch two `std::thread` instances (remember `.join()`) to compute the sum of the first and second halves of a `std::vector<int>`.
2. Replace a `std::mutex`-protected `bool done` flag with `std::atomic<bool>` and test signaling a worker loop.
3. Build a minimal producer/consumer pair using `std::mutex` + `std::condition_variable` where the producer pushes 5 items and calls `notify_one()`.
