---
title: "21. Debugging & Profiling"
order: 21
readTime: "11 min"
level: "Advanced"
---

# Debugging & Profiling

Why does guessing where your code is slow almost always optimize the wrong function—and how can adding a single `breakpoint()` call freeze time so you can inspect every variable live?

## The Mental Model: Read, Freeze, Measure

Debugging and profiling follow a strict discipline: **read** the traceback bottom-up to find the crash, **freeze** execution with `pdb` when state surprises you, and **measure** with `timeit` or `cProfile` before rewriting anything for speed.

| Tool | Purpose | Best Used When |
| :--- | :--- | :--- |
| Traceback | Shows exact call stack & exception | Any unhandled crash |
| `breakpoint()` / `pdb` | Interactive step-through debugger | Logic bugs, wrong variable state |
| `timeit` | Micro-benchmarks small snippets | Comparing 2 expressions (e.g., `in list` vs `in set`) |
| `cProfile` | Function-level CPU time breakdown | Whole-script slowness |

## Reading Tracebacks Bottom-Up

A Python traceback prints the **oldest call at the top** and the **exact crashing line at the bottom**:

```text
Traceback (most recent call last):
  File "app.py", line 12, in <module>
    print(average([]))
  File "app.py", line 5, in average
    return sum(nums) / len(nums)
ZeroDivisionError: division by zero
```

Start at the bottom (`ZeroDivisionError`), inspect line 5, then trace upward to see **who** passed `[]` on line 12.

## Interactive Debugging with `breakpoint()`

Drop `breakpoint()` anywhere in your code (Python 3.7+) to launch `pdb` right at that line:

```python
def apply_discount(prices: list[float], pct: float) -> list[float]:
    total = 0.0
    for p in prices:
        if p < 0:
            breakpoint()  # Pauses here! Inspect `p`, `prices`, `total`
        total += p * (1 - pct)
    return [round(total, 2)]
```

Essential `pdb` commands: `n` (next line), `s` (step into function), `c` (continue), `p expr` (print expression), `l` (list surrounding lines), `q` (quit).

## Benchmarking with `timeit` & `cProfile`

```python
import timeit

list_time = timeit.timeit("999_999 in data", setup="data = list(range(1_000_000))", number=100)
set_time = timeit.timeit("999_999 in data", setup="data = set(range(1_000_000))", number=100)
print(f"list: {list_time:.4f}s vs set: {set_time:.6f}s")
```

To profile an entire script from the terminal and sort by cumulative time:

```bash
python -m cProfile -s cumtime slow_script.py | head -n 20
```

## Watch Out: Leaving `breakpoint()` in Production

Forgetting a `breakpoint()` in deployed code hangs automated tests or web workers waiting for interactive stdin! Run `PYTHONBREAKPOINT=0 python app.py` in CI/production to disable all breakpoints globally, and let `ruff` flag leftover `breakpoint()` calls before committing.

## Practice

1. Write a buggy function with an off-by-one loop error, insert `breakpoint()`, and inspect variables with `p` and `n` in `pdb`.
2. Use `timeit` to compare joining 1,000 strings with `"".join(...)` vs `+=` inside a loop.
3. Run `python -m cProfile -s tottime` on a script with two helper functions and identify which function consumes the most CPU time.
