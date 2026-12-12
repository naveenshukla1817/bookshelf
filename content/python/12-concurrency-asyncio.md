---
title: "23. Concurrency: Threading, Multiprocessing & asyncio"
order: 23
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Asyncio Event Loop & Coroutine Tasks",
  "caption": "On a single thread, awaiting I/O suspends Task A and hands control back to the event loop so Task B runs immediately.",
  "nodes": [
    { "label": "Event Loop", "sub": "single-thread scheduler", "tone": "accent" },
    { "label": "Task A: await I/O", "sub": "yields control", "tone": "amber" },
    { "label": "Task B Runs", "sub": "while A waits", "tone": "emerald" },
    { "label": "Resume Task A", "sub": "when I/O ready", "tone": "accent" }
  ],
  "edges": ["schedules", "suspends", "wakes"]
}
```

## Watch Out: Calling Blocking Code Inside `async def`

Calling `time.sleep(2)` or synchronous `requests.get()` inside an `async def` function freezes the **entire event loop** so zero other coroutines can make progress. Always use `await asyncio.sleep(...)` and async clients like `httpx.AsyncClient`, or offload blocking calls with `await asyncio.to_thread(fn)`.

## Key Takeaways

- Because of CPython's **GIL**, `threading` and `asyncio` speed up **I/O-bound** workloads (waiting on network/disk), whereas `multiprocessing` speeds up **CPU-bound** math across multiple cores.
- `asyncio` multiplexes thousands of concurrent tasks on a single thread by switching whenever a coroutine hits `await`.
- Prefer `asyncio.TaskGroup()` (3.11+) for structured concurrency so sibling tasks cancel cleanly on failure.
- Never call blocking functions (`time.sleep`, synchronous `requests.get`) directly inside `async def`—use `await asyncio.sleep`, async clients, or `await asyncio.to_thread(...)`.

## Related Chapters

- [Databases & HTTP APIs](/book/python/databases-http) — use `httpx.AsyncClient` for non-blocking concurrent API calls.
- [Modern Python (3.10–3.14)](/book/python/modern-python) — explore `asyncio.TaskGroup` and experimental no-GIL (`3.13t`/`3.14t`) builds.
- [Building Your First Server](/book/rest-apis/04-building-first-server) — see how async event loops power high-concurrency web servers.

## Practice

1. Write an `async` fetcher using `asyncio.gather` and `asyncio.Semaphore(3)` to limit concurrency to 3 tasks at a time.
2. Benchmark computing `sum(i * i for i in range(5_000_000))` sequentially vs across 4 processes in `ProcessPoolExecutor` (guarded by `if __name__ == "__main__":`).
3. Explain in two sentences why `asyncio` scales better than `threading` for 5,000 concurrent WebSocket connections.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Wrap the awaited work inside `async with sem:` so at most 3 coroutines execute the body concurrently:

```python
import asyncio

async def fetch_one(sem: asyncio.Semaphore, idx: int) -> str:
    async with sem:
        await asyncio.sleep(0.2)
        return f"item-{idx}"

async def main() -> None:
    sem = asyncio.Semaphore(3)
    results = await asyncio.gather(*(fetch_one(sem, i) for i in range(10)))
    print(results)

asyncio.run(main())
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Split the work into chunks and guard the `ProcessPoolExecutor` call with `if __name__ == "__main__":` so child processes don't re-execute the parent script:

```python
import time
from concurrent.futures import ProcessPoolExecutor

def chunk_sum(bounds: tuple[int, int]) -> int:
    start, stop = bounds
    return sum(i * i for i in range(start, stop))

if __name__ == "__main__":
    t0 = time.perf_counter()
    seq = sum(i * i for i in range(5_000_000))
    print(f"Sequential: {time.perf_counter() - t0:.3f}s")

    chunks = [(i * 1_250_000, (i + 1) * 1_250_000) for i in range(4)]
    t1 = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        par = sum(pool.map(chunk_sum, chunks))
    print(f"4 Processes: {time.perf_counter() - t1:.3f}s (match={seq == par})")
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Each OS thread reserves megabytes of stack memory and incurs kernel context-switching overhead, which quickly exhausts RAM and CPU time at 5,000 threads. By contrast, `asyncio` runs all 5,000 WebSockets on a **single thread** as lightweight coroutine objects (a few kilobytes each), switching cooperatively in user space only when sockets have ready I/O.

</details>
