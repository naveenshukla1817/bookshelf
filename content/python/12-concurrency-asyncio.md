---
title: "23. Concurrency: Threading, Multiprocessing & asyncio"
order: 23
readTime: "12 min"
level: "Advanced"
---

# Concurrency: Threading, Multiprocessing & asyncio

Why can spinning up 8 Python threads make a heavy math loop **slower** instead of faster—yet make 100 network API calls finish 50× quicker?

## The Mental Model: Waiting vs. Crunching (and the GIL)

CPython has a **Global Interpreter Lock (GIL)**: only one thread executes Python bytecode at a time per process.
- When a thread **waits** on network or disk I/O, it releases the GIL—so `threading` and `asyncio` fly!
- When a thread **crunches** CPU math, threads fight over the single GIL—so use `multiprocessing` to run across separate CPU cores.

| Workload | Best Tool | Why |
| :--- | :--- | :--- |
| Hundreds/thousands of network calls | `asyncio` | Single thread, tiny memory footprint, cooperative switching |
| Blocking I/O libraries (`requests`, DB drivers) | `ThreadPoolExecutor` | Releases GIL during OS I/O waits |
| Heavy CPU math / image / data crunching | `ProcessPoolExecutor` | Separate Python processes bypass the GIL |

## Thread & Process Pools

```python
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

def check_url(url: str) -> str:
    return f"OK: {url}"

urls = ["https://example.com/1", "https://example.com/2", "https://example.com/3"]

with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(check_url, urls))
print(results)
```

## Asynchronous Programming With `asyncio`

```python
import asyncio
import time

async def fetch_book(slug: str) -> str:
    await asyncio.sleep(0.3)  # non-blocking wait; other tasks run now!
    return f"Loaded {slug}"

async def main():
    start = time.perf_counter()
    # Run all 3 concurrently (~0.3s total, NOT 0.9s!)
    books = await asyncio.gather(
        fetch_book("python"),
        fetch_book("javascript"),
        fetch_book("cpp"),
    )
    print(books, f"in {time.perf_counter() - start:.2f}s")

asyncio.run(main())
```

Use `asyncio.TaskGroup()` (Python 3.11+) when you want structured concurrency that automatically cancels sibling tasks if one raises an exception.

## Watch Out: Calling Blocking Code Inside `async def`

Calling `time.sleep(2)` or synchronous `requests.get()` inside an `async def` function freezes the **entire event loop** so zero other coroutines can make progress. Always use `await asyncio.sleep(...)` and async clients like `httpx.AsyncClient`, or offload blocking calls with `await asyncio.to_thread(fn)`.

## Practice

1. Write an `async` fetcher using `asyncio.gather` and `asyncio.Semaphore(3)` to limit concurrency to 3 tasks at a time.
2. Benchmark computing `sum(i * i for i in range(5_000_000))` sequentially vs across 4 processes in `ProcessPoolExecutor` (guarded by `if __name__ == "__main__":`).
3. Explain in two sentences why `asyncio` scales better than `threading` for 5,000 concurrent WebSocket connections.
