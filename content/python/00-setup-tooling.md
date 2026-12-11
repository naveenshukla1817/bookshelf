---
title: "01. Setup & Tooling"
order: 1
readTime: "8 min"
level: "Beginner"
---

# Setup & Tooling

Why does typing `python` work on one machine, require `python3` on another, and refuse to run altogether on a fresh Windows terminal unless you check one tiny box—and how do pros keep every file effortlessly clean?

## The Mental Model: Workshop Before Woodwork

Before building furniture, you set up a workbench: a saw, a tape measure, and a broom. In Python, your workbench has three parts: the **interpreter** (which executes your code), the **REPL** (an interactive scratchpad for instant experiments), and **code quality tools** like `ruff` or `black` that format and lint your files automatically.

| Tool | Role | Typical Command |
| :--- | :--- | :--- |
| `python` / `py` | Run scripts or launch REPL | `python hello.py` |
| REPL (`>>>`) | Test expressions live | `python` then `2 ** 10` |
| `ruff` | Ultra-fast linter & formatter | `ruff check .` / `ruff format .` |
| `black` | Opinionated code formatter | `black .` |

## Installing Python and Checking Your Version

Download Python 3.12+ from `python.org` (or install via `winget`, `brew`, or `uv`). On Windows, always check **"Add python.exe to PATH"** during installation, or use the Windows launcher `py`.

```bash
# Verify your Python installation (macOS/Linux vs Windows)
python3 --version
py --version        # Windows launcher

# Launch the interactive REPL
python3
```

Inside the REPL, Python evaluates every line immediately and prints the result—type `exit()` or press `Ctrl+D` (`Ctrl+Z` + Enter on Windows) to leave.

```python
>>> 2 ** 10
1024
>>> "ha" * 3
'hahaha'
```

## Running Scripts, Comments & PEP 8 Style

Save code in a `.py` file and run it from your terminal. Use `#` for inline comments explaining **why** something exists, not what the code literally says.

```python
# hello.py — run with: python hello.py
MAX_RETRIES = 3  # Constants use UPPER_SNAKE_CASE per PEP 8


def greet_user(user_name: str) -> None:
    """Print a friendly greeting (docstring)."""
    print(f"Hello, {user_name}!")


greet_user("Maya")
```

Python's official style guide, **PEP 8**, keeps codebases readable across teams:
- Indent with **4 spaces** (never tabs).
- Use `snake_case` for variables/functions, `PascalCase` for classes, and `UPPER_SNAKE_CASE` for constants.
- Keep lines under **79–88 characters** and leave two blank lines around top-level functions.

## Auto-Formatting with `ruff` and `black`

Instead of arguing over spaces or quotes in code reviews, let a formatter handle it in milliseconds:

```bash
pip install ruff
ruff format hello.py   # Formats code (PEP 8 compliant)
ruff check hello.py    # Catches unused imports, typos, and bugs
```

## Watch Out: Running `python` Inside the REPL

Beginners often open the REPL (`>>>`) and type `python hello.py`, triggering a `SyntaxError`. Terminal commands like `python hello.py` or `pip install ruff` belong in your **OS shell** (`$` or `>`), whereas Python expressions belong inside the **`>>>` REPL** or a `.py` file.

## Practice

1. Check your installed Python version in the terminal, launch the REPL, and compute the number of seconds in a 365-day year.
2. Create `intro.py` following PEP 8 naming rules with one constant, one function, and a comment explaining why the constant has that value, then run it.
3. Intentionally add ugly spacing (`x=1+2`) to `intro.py`, then run `ruff format intro.py` (or `black intro.py`) and inspect how it cleans up the file.
