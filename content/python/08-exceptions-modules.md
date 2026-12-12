---
title: "12. Exceptions, Modules & Virtual Environments"
order: 12
readTime: "5 min"
level: "Intermediate"
---

# Exceptions, Modules & Virtual Environments

Why does installing a package for Project B suddenly break Project A—and why is writing `except:` without an error type one of the most dangerous habits in Python?

## The Mental Model: Fail Loudly at Boundaries, Isolate Environments

Good software catches *expected* failures cleanly (bad user input, missing file) while letting *unexpected* bugs surface with clear tracebacks—and keeps each project's dependencies inside its own `.venv` bubble.

## Structured Exception Handling (`try / except / else / finally`)

```python
class InvalidPortError(ValueError):
    """Raised when a port number is outside 1..65535."""

def parse_port(raw: str) -> int:
    try:
        port = int(raw)
        if not 1 <= port <= 65535:
            raise InvalidPortError(f"Port {port} must be 1..65535")
    except ValueError as err:
        print(f"Configuration error: {err}")
        raise
    else:
        print("Port validated successfully.")
        return port
    finally:
        print("Validation check complete.")
```

- `else` runs **only** if `try` raised zero exceptions (keeping your `try` block tiny and focused).
- `finally` **always** runs—even if an error is re-raised.

```diagram
{
  "type": "flow",
  "title": "Exception Unwinding & Try/Except/Finally",
  "caption": "finally always runs after except or else—even before an uncaught or re-raised exception unwinds up the call stack.",
  "nodes": [
    { "label": "1. try: block", "sub": "raises or succeeds", "tone": "accent" },
    { "label": "2. except / else", "sub": "error vs clean path", "tone": "amber" },
    { "label": "3. finally: block", "sub": "runs in ALL cases", "tone": "emerald" },
    { "label": "4. Propagate?", "sub": "unwind if uncaught", "tone": "rose" }
  ],
  "edges": ["branch", "cleanup", "re-raise"]
}
```

## Modules & The `if __name__ == "__main__":` Guard

Whenever you `import helper`, Python executes the top-level code inside `helper.py`! Wrap runnable demos or CLI code inside `__main__` so importing never triggers accidental side effects.

```python
# text_utils.py
def slugify(text: str) -> str:
    return "-".join(text.lower().strip().split())

if __name__ == "__main__":
    # Runs only via `python text_utils.py`, NOT when imported!
    assert slugify("Hello Python World") == "hello-python-world"
    print("Self-test passed!")
```

## Virtual Environments (`venv`) & `pip`

```bash
python -m venv .venv
# Windows:       .venv\Scripts\activate
# macOS / Linux: source .venv/bin/activate
python -m pip install pytest httpx
python -m pip freeze > requirements.txt
```

## Watch Out: Bare `except:` Swallows `Ctrl+C`

A bare `except:` catches `KeyboardInterrupt` and `SystemExit` too, making scripts impossible to stop cleanly and hiding typos (`NameError`). Always catch specific classes like `except (ValueError, KeyError) as e:`.

## Key Takeaways

- Catch specific exception classes (`except ValueError as err:`), never bare `except:` which swallows `KeyboardInterrupt` and hides bugs.
- Use `else:` for code that should run only when `try:` succeeds, and `finally:` for guaranteed cleanup.
- Guard runnable script entry points with `if __name__ == "__main__":` so importing a module never triggers unintended side effects.
- Isolate every project's dependencies inside its own `.venv` virtual environment.

## Related Chapters

- [Packages & Project Structure](/book/python/packages-project-structure) — scale single-file modules into `src/` packages with `pyproject.toml`.
- [Debugging & Profiling](/book/python/debugging-profiling) — read bottom-up tracebacks and freeze state with `breakpoint()`.
- [.gitignore & Untracking](/book/git/04-gitignore-untracking) — keep `.venv/` and `__pycache__/` out of version control.

## Practice

1. Create a custom `NegativeBalanceError` and raise it inside a `withdraw(balance, amount)` function.
2. Build a `converters.py` module with `c_to_f` and `f_to_c`, protect its test calls with `__name__ == "__main__"`, and import it from a second script.
3. Create a `.venv` in a temp folder and verify `python -m pip list` shows an isolated package list.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Subclass `ValueError` (or `Exception`) so callers can catch either the specific domain error or a standard `ValueError`:

```python
class NegativeBalanceError(ValueError):
    """Raised when a withdrawal exceeds the available balance."""

def withdraw(balance: float, amount: float) -> float:
    if amount > balance:
        raise NegativeBalanceError(f"Cannot withdraw {amount} from {balance}")
    return balance - amount
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Put self-tests under `if __name__ == "__main__":` in `converters.py` so `import converters` only exposes the functions:

```python
# converters.py
def c_to_f(c: float) -> float:
    return c * 9 / 5 + 32

def f_to_c(f: float) -> float:
    return (f - 32) * 5 / 9

if __name__ == "__main__":
    assert c_to_f(0) == 32
    assert round(f_to_c(212), 2) == 100.0
```

Then in `main.py`, `from converters import c_to_f` runs without executing the `assert` block.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Create and activate `.venv`, then check `pip list`—only `pip` (and possibly `setuptools`) should appear in a fresh environment:

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
python -m pip list
```

</details>
