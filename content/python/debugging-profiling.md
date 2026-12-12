---
title: "21. Debugging & Profiling"
order: 21
readTime: "4 min"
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

## Key Takeaways

- Read Python tracebacks **bottom-up**: start with the exception type and crashing line, then trace upward to see which caller supplied bad state.
- Use `breakpoint()` to drop into `pdb` (`n`, `s`, `c`, `p expr`, `q`), and set `PYTHONBREAKPOINT=0` in CI/production so forgotten breakpoints never hang.
- Always **measure before optimizing**: use `timeit` for micro-benchmarks and `python -m cProfile -s cumtime` to locate real CPU bottlenecks.

## Related Chapters

- [Exceptions, Modules & Virtual Environments](/book/python/08-exceptions-modules) — understand exception types and how stack frames unwind.
- [Lists, Tuples, Sets & Dictionaries](/book/python/05-data-structures) — see why switching `list` membership to `set` slashes lookup runtime.
- [Big-O Complexity](/book/dsa/01-big-o-complexity) — reason about algorithmic scaling alongside `timeit` measurements.

## Practice

1. Write a buggy function with an off-by-one loop error, insert `breakpoint()`, and inspect variables with `p` and `n` in `pdb`.
2. Use `timeit` to compare joining 1,000 strings with `"".join(...)` vs `+=` inside a loop.
3. Run `python -m cProfile -s tottime` on a script with two helper functions and identify which function consumes the most CPU time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Insert `breakpoint()` just before the suspect index access; in `pdb`, run `p i` and `p items[i]` and step with `n` to spot `range(len(items) + 1)` going past the last valid index:

```python
def sum_items(items: list[int]) -> int:
    total = 0
    for i in range(len(items) + 1):  # BUG: off-by-one!
        if i == len(items):
            breakpoint()  # Inspect `p i` and `p len(items)` here
        total += items[i]
    return total
```

Fixing `range(len(items) + 1)` to `range(len(items))` (or iterating `for x in items:`) resolves the `IndexError`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`"".join(...)` allocates the final string once, whereas repeated `+=` can allocate intermediate strings:

```python
import timeit

join_time = timeit.timeit(
    '"".join(str(i) for i in range(1000))',
    number=1000,
)
plus_time = timeit.timeit(
    's = ""\nfor i in range(1000): s += str(i)',
    number=1000,
)
print(f"join: {join_time:.4f}s vs +=: {plus_time:.4f}s")
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Write two helpers (`fast_work` and `heavy_work`) in `profile_demo.py` and run `cProfile` sorted by `tottime` (time spent directly inside each function, excluding subcalls):

```bash
python -m cProfile -s tottime profile_demo.py
```

Look at the top rows under `tottime`—`heavy_work` will sit near the top with the highest self-time and cumulative time.

</details>
