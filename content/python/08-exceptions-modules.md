---
title: "12. Exceptions, Modules & Virtual Environments"
order: 12
readTime: "11 min"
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

## Practice

1. Create a custom `NegativeBalanceError` and raise it inside a `withdraw(balance, amount)` function.
2. Build a `converters.py` module with `c_to_f` and `f_to_c`, protect its test calls with `__name__ == "__main__"`, and import it from a second script.
3. Create a `.venv` in a temp folder and verify `python -m pip list` shows an isolated package list.
