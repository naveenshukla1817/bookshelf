---
title: "15. Packages & Project Structure"
order: 15
readTime: "5 min"
level: "Intermediate"
---

# Packages & Project Structure

Why does `from utils import parse` work inside your editor yet crash with `ModuleNotFoundError` when you run a test file—and how does a single `pyproject.toml` file unify dependencies, metadata, and CLI entry points?

## The Mental Model: Modules, Packages & `src/` Layout

A **module** is a single `.py` file. A **package** is a folder containing an `__init__.py` file that groups modules into a clean namespace. Modern projects place packages under `src/` so tests always import the **installed** package rather than accidentally importing raw local folders.

```text
my_app/
├── pyproject.toml
├── src/
│   └── my_app/
│       ├── __init__.py
│       ├── core.py
│       └── cli.py
└── tests/
    └── test_core.py
```

## `__init__.py` and Absolute vs. Relative Imports

`__init__.py` runs once when the package is imported and lets you expose a clean public API via `__all__`:

```python
# src/my_app/__init__.py
from .core import calculate_tax  # relative import inside same package

__all__ = ["calculate_tax"]
```

Compare the two import styles:
- **Absolute import** (`from my_app.core import calculate_tax`): preferred in external scripts, tests, and across subpackages because it is explicit.
- **Relative import** (`from .core import calculate_tax`): convenient inside the same package (`..` goes up one level), making package renames painless.

## Modern Packaging with `pyproject.toml`

`pyproject.toml` replaces legacy `setup.py` and `requirements.txt` as the single source of truth:

```toml
[project]
name = "my-app"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27"]

[project.scripts]
my-app = "my_app.cli:main"
```

## Fast Dependency Workflows: `pip` and `uv`

Install your own project in **editable mode** (`-e .`) so edits to `src/` take effect immediately without reinstalling:

```bash
# Traditional pip workflow
python -m venv .venv
pip install -e ".[dev]"

# Modern uv workflow (10-100x faster resolver & installer)
uv init my-app
uv add httpx
uv run pytest
```

## Watch Out: Circular Imports & Running Files Inside Packages

If `a.py` imports `b.py` at top level and `b.py` imports `a.py`, Python raises `ImportError: cannot import name ... (partially initialized module)`. Fix circular imports by extracting shared code into a third module or moving the import inside a function. Also never run `python src/my_app/cli.py` directly when it uses relative imports—run `python -m my_app.cli` from the project root instead!

## Key Takeaways

- Placing code inside a **`src/` layout** ensures `pytest` imports the installed package cleanly rather than shadowing it with local files.
- `__init__.py` marks a folder as a package and lets you curate its public surface with `__all__`.
- `pyproject.toml` unifies package metadata, dependencies, Python version constraints, and `[project.scripts]` CLI entry points.
- Install packages locally in editable mode (`pip install -e .` or `uv add` / `uv run`) and run module entry points with `python -m pkg.mod`.

## Related Chapters

- [Exceptions, Modules & Virtual Environments](/book/python/08-exceptions-modules) — review `.venv` isolation and `if __name__ == "__main__":`.
- [Type Hints & Testing with pytest](/book/python/11-typing-testing) — structure `tests/` alongside `src/` for clean test discovery.
- [.gitignore & Untracking](/book/git/04-gitignore-untracking) — exclude `dist/`, `*.egg-info/`, and `.venv/` from Git commits.

## Practice

1. Create a `src/calc/` package with `ops.py` (`add`, `mul`) and `__init__.py` re-exporting both functions.
2. Add a minimal `pyproject.toml` with `[project]` metadata and `[project.scripts]` pointing to a `main()` function.
3. Install the package in editable mode (`pip install -e .` or `uv pip install -e .`) and verify importing `calc` works from outside the repo folder.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Create `src/calc/ops.py` and re-export the public functions via relative import in `src/calc/__init__.py`:

```python
# src/calc/ops.py
def add(a: float, b: float) -> float:
    return a + b

def mul(a: float, b: float) -> float:
    return a * b
```

```python
# src/calc/__init__.py
from .ops import add, mul

__all__ = ["add", "mul"]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Declare `setuptools` as the build backend so `src/` discovery works cleanly out of the box:

```toml
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "calc"
version = "0.1.0"
requires-python = ">=3.11"

[project.scripts]
calc-cli = "calc.cli:main"
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Installing with `-e .` writes an editable `.pth`/finder hook into `.venv/site-packages`, so Python resolves `import calc` from any working directory:

```bash
pip install -e .
cd ..
python -c "import calc; print(calc.add(2, 3))"
```

</details>
