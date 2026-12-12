---
title: "18. Iterators, Generators & Decorators"
order: 18
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Generator Lazy Evaluation Pipeline",
  "caption": "Each next() call resumes the suspended generator frame until the next yield, keeping memory usage O(1) until StopIteration.",
  "nodes": [
    { "label": "next(gen)", "sub": "caller asks 1 item", "tone": "accent" },
    { "label": "Resume Frame", "sub": "runs until yield", "tone": "amber" },
    { "label": "yield value", "sub": "pauses & saves state", "tone": "emerald" },
    { "label": "StopIteration", "sub": "when exhausted", "tone": "rose" }
  ],
  "edges": ["pulls", "pauses", "done"]
}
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

## Key Takeaways

- **Generators** (`yield`) compute and emit one item on demand, preserving frame state between calls with $O(1)$ memory.
- Remember that generators are **single-pass**—once exhausted, iterating again yields nothing unless you re-call the generator function.
- **Decorators** wrap functions cleanly without modifying their body; always attach `@functools.wraps(fn)` to preserve `__name__` and `__doc__`.
- `@contextmanager` turns a single `try / yield / finally` generator into a reusable `with` block.

## Related Chapters

- [Functions Deep Dive](/book/python/functions-deep-dive) — understand the closures that power decorator wrappers.
- [Comprehensions & String Processing](/book/python/06-comprehensions-strings) — compare generator expressions `(...)` with `yield` functions.
- [Stdlib Essentials I](/book/python/stdlib-essentials) — combine generators with `itertools.islice` and `functools` helpers.

## Practice

1. Write an infinite `fibonacci()` generator and print the first 10 values using `itertools.islice`.
2. Build a `@retry(attempts=3)` decorator factory that retries a flaky function before raising the final exception.
3. Write a `@contextmanager` that temporarily overrides an environment/config dict key and restores it on exit.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`fibonacci()` runs an infinite `while True:` loop safely because `yield` pauses after each number, and `islice(..., 10)` stops pulling after 10 items:

```python
from itertools import islice

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(list(islice(fibonacci(), 10)))  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

A decorator factory adds an outer function taking `attempts` that returns the actual decorator:

```python
from functools import wraps

def retry(attempts: int = 3):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return fn(*args, **kwargs)
                except Exception:
                    if attempt == attempts:
                        raise
        return wrapper
    return decorator
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Save the sentinel/previous value before `yield`, and restore or delete it inside `finally:` so cleanup runs even if an error happens inside the `with` block:

```python
from contextlib import contextmanager

@contextmanager
def override_key(config: dict, key: str, value):
    had_key = key in config
    old_value = config.get(key)
    config[key] = value
    try:
        yield config
    finally:
        if had_key:
            config[key] = old_value
        else:
            config.pop(key, None)
```

</details>
