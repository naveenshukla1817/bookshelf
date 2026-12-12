---
title: "21. Threads Basics"
order: 21
readTime: "6 min"
level: "Advanced"
---

# Threads Basics

Why can incrementing a plain `int counter` across two threads lose thousands of updates—and how do `std::atomic`, `std::future`, and `std::condition_variable` coordinate work safely without busy-waiting?

## The Mental Model: Independent Execution Timelines Sharing Memory

Threads inside one process share the same heap and globals. Without synchronization, two threads reading and writing the same address create a **data race** (Undefined Behavior). You have three clean tools: `std::atomic` for lock-free counters, `std::async`/`std::future` for returning values, and `std::condition_variable` for signaling events.

## Launching `std::thread` vs. `std::async` / `std::future`

`std::thread` runs a void callable and requires `.join()` (or `.detach()`). When you want a **return value** or exception propagated back from a background task, `std::async` + `std::future` is cleaner:

```diagram
{
  "type": "flow",
  "title": "std::thread & Mutex Synchronization Flow",
  "caption": "Concurrent threads serialize access to shared state via an RAII lock guard (std::scoped_lock), releasing the mutex on scope exit before joining.",
  "nodes": [
    { "label": "Worker Threads", "sub": "t1 & t2 run parallel", "tone": "default" },
    { "label": "Acquire Lock", "sub": "scoped_lock(mtx)", "tone": "amber" },
    { "label": "Critical Section", "sub": "Mutate shared state", "tone": "accent" },
    { "label": "Release & Join", "sub": "RAII unlock + join()", "tone": "emerald" }
  ],
  "edges": ["compete", "1 at a time", "scope exit"]
}
```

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

## Key Takeaways

- Unsynchronized concurrent reads/writes to the same memory cause data races (Undefined Behavior); protect shared state with `std::mutex` or `std::atomic`.
- Use `std::async` + `std::future` when a background task needs to return a computed result or propagate an exception.
- Use `std::condition_variable::wait(lock, predicate)` to sleep without busy-waiting while guarding against spurious wakeups.
- Always `.join()` every `std::thread` before destruction (or prefer C++20 `std::jthread`).

## Related Chapters

- [22. Multithreading & C++20 Features](/book/cpp/12-concurrency-cpp20)
- [14. Lambdas & Callables](/book/cpp/lambdas-callables)
- [23. Chrono, Random & Filesystem](/book/cpp/chrono-random-filesystem)

## Practice

1. Launch two `std::thread` instances (remember `.join()`) to compute the sum of the first and second halves of a `std::vector<int>`.
2. Replace a `std::mutex`-protected `bool done` flag with `std::atomic<bool>` and test signaling a worker loop.
3. Build a minimal producer/consumer pair using `std::mutex` + `std::condition_variable` where the producer pushes 5 items and calls `notify_one()`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <numeric>
#include <thread>
#include <vector>

int main() {
    std::vector<int> v(1000, 3);
    long long s1 = 0, s2 = 0;
    auto mid = v.begin() + v.size() / 2;

    std::thread t1([&]() { s1 = std::accumulate(v.begin(), mid, 0LL); });
    std::thread t2([&]() { s2 = std::accumulate(mid, v.end(), 0LL); });
    t1.join();
    t2.join();
    std::cout << "Total: " << (s1 + s2) << "\n";  // 3000
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <atomic>
#include <chrono>
#include <iostream>
#include <thread>

int main() {
    std::atomic<bool> done{false};
    std::thread worker([&]() {
        while (!done.load(std::memory_order_acquire)) {
            std::this_thread::sleep_for(std::chrono::milliseconds(5));
        }
        std::cout << "Worker stopped cleanly\n";
    });
    std::this_thread::sleep_for(std::chrono::milliseconds(20));
    done.store(true, std::memory_order_release);
    worker.join();
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

int main() {
    std::mutex mtx;
    std::condition_variable cv;
    std::queue<int> q;
    bool finished = false;

    std::thread producer([&]() {
        for (int i = 1; i <= 5; ++i) {
            {
                std::lock_guard<std::mutex> lk(mtx);
                q.push(i);
            }
            cv.notify_one();
        }
        {
            std::lock_guard<std::mutex> lk(mtx);
            finished = true;
        }
        cv.notify_one();
    });

    std::thread consumer([&]() {
        std::unique_lock<std::mutex> lk(mtx);
        while (!finished || !q.empty()) {
            cv.wait(lk, [&]() { return finished || !q.empty(); });
            while (!q.empty()) {
                std::cout << "Got: " << q.front() << "\n";
                q.pop();
            }
        }
    });

    producer.join();
    consumer.join();
}
```

</details>
