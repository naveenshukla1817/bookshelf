---
title: "24. Capstone: CLI Expense Tracker"
order: 24
readTime: "6 min"
level: "Advanced"
---

# Capstone: CLI Expense Tracker

How do you tie together `sqlite3`, `argparse`, dataclasses, type hints, and `pytest` into a clean, tested command-line application—and migrate legacy JSON data without losing a single expense?

## The Mental Model: Clean Architecture in Miniature

A maintainable CLI app separates **three layers**: a typed **data model & storage layer** (`storage.py`), a thin **CLI layer** (`cli.py`) using `argparse` subcommands, and an automated **test suite** (`test_tracker.py`) running against temporary databases.

```text
expense_tracker/
├── storage.py       # Expense dataclass + sqlite3 CRUD + JSON import
├── cli.py           # argparse subcommands: add, list, summary, import-json
└── test_tracker.py  # pytest tests using tmp_path
```

## Step 1: Typed Model & `sqlite3` Storage (`storage.py`)

```python
from dataclasses import dataclass
from datetime import date
import json
from pathlib import Path
import sqlite3

@dataclass(frozen=True)
class Expense:
    category: str
    amount: float
    note: str
    spent_on: str

def init_db(db_path: Path) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            note TEXT NOT NULL,
            spent_on TEXT NOT NULL
        )"""
    )
    conn.commit()
    return conn

def add_expense(conn: sqlite3.Connection, exp: Expense) -> None:
    conn.execute(
        "INSERT INTO expenses (category, amount, note, spent_on) VALUES (?, ?, ?, ?)",
        (exp.category, exp.amount, exp.note, exp.spent_on),
    )
    conn.commit()

def migrate_from_json(conn: sqlite3.Connection, json_path: Path) -> int:
    records = json.loads(json_path.read_text(encoding="utf-8"))
    for r in records:
        add_expense(conn, Expense(r["category"], float(r["amount"]), r["note"], r["spent_on"]))
    return len(records)
```

## Step 2: `argparse` Subcommands (`cli.py`)

```python
import argparse
from datetime import date
from pathlib import Path
from storage import Expense, add_expense, init_db

def main() -> None:
    parser = argparse.ArgumentParser(prog="expenses")
    parser.add_argument("--db", type=Path, default=Path("expenses.db"))
    sub = parser.add_subparsers(dest="command", required=True)

    add_p = sub.add_parser("add")
    add_p.add_argument("category")
    add_p.add_argument("amount", type=float)
    add_p.add_argument("--note", default="")

    sub.add_parser("summary")
    args = parser.parse_args()

    with init_db(args.db) as conn:
        if args.command == "add":
            add_expense(conn, Expense(args.category, args.amount, args.note, date.today().isoformat()))
            print("Saved expense.")
        elif args.command == "summary":
            rows = conn.execute("SELECT category, SUM(amount) AS total FROM expenses GROUP BY category")
            for r in rows:
                print(f"{r['category']:<12} ${r['total']:>8.2f}")

if __name__ == "__main__":
    main()
```

## Step 3: Testing with `pytest` (`test_tracker.py`)

```python
from pathlib import Path
from storage import Expense, add_expense, init_db, migrate_from_json

def test_add_and_migrate(tmp_path: Path) -> None:
    db = tmp_path / "test.db"
    seed = tmp_path / "old.json"
    seed.write_text('[{"category":"food","amount":12.5,"note":"lunch","spent_on":"2026-12-01"}]')

    with init_db(db) as conn:
        count = migrate_from_json(conn, seed)
        add_expense(conn, Expense("travel", 20.0, "bus", "2026-12-02"))
        total = conn.execute("SELECT SUM(amount) FROM expenses").fetchone()[0]

    assert count == 1
    assert total == 32.5
```

## Watch Out: Forgetting to Close `sqlite3.Connection` on Windows

Remember that `with sqlite3.connect(...) as conn:` commits or rolls back transactions—it does **not** close the file handle! On Windows, an unclosed connection can block `pytest`'s `tmp_path` cleanup or file deletion. Wrap it with `contextlib.closing(init_db(db))` or call `conn.close()` in a `finally` block.

## Key Takeaways

- Separating **storage (`storage.py`)**, **CLI parsing (`cli.py`)**, and **automated tests (`test_tracker.py`)** keeps small apps clean and easy to extend.
- Frozen `@dataclass` models paired with parameterized `sqlite3` queries (`?` placeholders) prevent accidental mutation and SQL injection.
- `with sqlite3.connect(...) as conn:` commits or rolls back transactions automatically, but you must still close the connection (`contextlib.closing` or `conn.close()`) to release file locks on Windows.

## Related Chapters

- [Databases & HTTP APIs](/book/python/databases-http) — review parameterized `sqlite3` queries and `row_factory`.
- [Scripting & CLI Automation](/book/python/scripting-cli) — explore `argparse` subcommands, flags, and environment variables.
- [Type Hints & Testing with pytest](/book/python/11-typing-testing) — practice `tmp_path` isolation and `pytest.raises` checks.

## Practice

1. Add a `list` subcommand with an optional `--category` filter to `cli.py` and run it from your terminal.
2. Validate that `amount > 0` inside `add_expense` (raising `ValueError` otherwise) and write a `pytest.raises(ValueError)` test for it.
3. Package the project with a `pyproject.toml` `[project.scripts]` entry point so `expenses summary` runs as a real command.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Register a `list` subparser with `--category` and branch on whether `args.category` is provided using parameterized SQL:

```python
list_p = sub.add_parser("list")
list_p.add_argument("--category", default=None)

# Inside command dispatch:
elif args.command == "list":
    if args.category:
        rows = conn.execute(
            "SELECT spent_on, category, amount, note FROM expenses WHERE category = ?",
            (args.category,),
        )
    else:
        rows = conn.execute("SELECT spent_on, category, amount, note FROM expenses")
    for r in rows:
        print(f"{r['spent_on']} | {r['category']:<10} | ${r['amount']:>7.2f} | {r['note']}")
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Enforce domain invariants in `storage.py` before writing to SQLite, then assert `pytest.raises(ValueError)` in `test_tracker.py`:

```python
# In storage.py
def add_expense(conn: sqlite3.Connection, exp: Expense) -> None:
    if exp.amount <= 0:
        raise ValueError("Expense amount must be positive")
    conn.execute(
        "INSERT INTO expenses (category, amount, note, spent_on) VALUES (?, ?, ?, ?)",
        (exp.category, exp.amount, exp.note, exp.spent_on),
    )
    conn.commit()
```

```python
# In test_tracker.py
import contextlib
import pytest

def test_rejects_non_positive_amount(tmp_path: Path) -> None:
    with contextlib.closing(init_db(tmp_path / "t.db")) as conn:
        with pytest.raises(ValueError, match="positive"):
            add_expense(conn, Expense("food", -5.0, "bad", "2026-12-01"))
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Add a `pyproject.toml` mapping `expenses` to `expense_tracker.cli:main` and install in editable mode (`pip install -e .`):

```toml
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "expense-tracker"
version = "0.1.0"
requires-python = ">=3.11"

[project.scripts]
expenses = "expense_tracker.cli:main"
```

After running `pip install -e .`, you can invoke `expenses summary` directly from your terminal.

</details>
