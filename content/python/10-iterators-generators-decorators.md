---
title: "10. Iterators, Generators & Decorators"
order: 10
readTime: "12 min"
level: "Advanced"
---

# Iterators, Generators & Decorators

How can Python process a 10 GB log file on a laptop with 4 GB of RAM—and how can adding a single `@cache` or `@timed` line supercharge a function without touching its body?

## The Mental Model: Lazy Streams & Function Wrappers

A normal function computes **everything** and returns a finished list. A **generator** (`yield`) acts like a conveyor belt: it pauses and hands you one item only when you ask for the next one. A **decorator** is a gift-wrapper around a function that runs extra logic before and after calling it.

## Generators With `yield`

```python
def stream_errors(path: str):
    """Yield error lines one at a time without loading the whole file."""
    with open(path, encoding="utf-8") as file:
        for line_no, line in enumerate(file, start=1):
            if "ERROR" in line:
                yield line_no, line.strip()

# Pull items lazily:
for num, msg in stream_errors("server.log"):
    print(f"Line {num}: {msg}")
    break  # stops reading the file immediately!
```

## Writing Clean Decorators

Always attach `@functools.wraps(fn)` to your wrapper so the decorated function keeps its real `__name__` and `__doc__`.

```python
import time
from functools import wraps

def timed(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f"[timed] {fn.__name__} ran in {ms:.2f} ms")
    return wrapper

@timed
def sum_squares(limit: int) -> int:
    return sum(i * i for i in range(limit))

sum_squares(100_000)
```

## Custom Context Managers (`with`)

```python
from contextlib import contextmanager

@contextmanager
def timer_block(label: str):
    start = time.perf_counter()
    try:
        yield  # code inside the `with` block executes right here
    finally:
        print(f"{label}: {(time.perf_counter() - start):.4f}s")

with timer_block("batch job"):
    _ = sum(range(1_000_000))
```

## Watch Out: Generators Exhaust After One Pass

Unlike a `list`, once you loop through a generator, it is **empty** (`list(gen)` a second time gives `[]`). If you need to iterate multiple times, either materialize it as a `list` or re-call the generator function.

## Practice

1. Write an infinite `fibonacci()` generator and print the first 10 values using `itertools.islice`.
2. Build a `@retry(attempts=3)` decorator factory that retries a flaky function before raising the final exception.
3. Write a `@contextmanager` that temporarily overrides an environment/config dict key and restores it on exit.
