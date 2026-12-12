---
title: "19. Type Hints & Testing with pytest"
order: 19
readTime: "4 min"
level: "Advanced"
---

# Type Hints & Testing with pytest

If Python does not enforce type hints at runtime, why do almost all production Python codebases rely heavily on type annotations and `pytest` suites?

## The Mental Model: Catch Bugs Before Code Even Runs

Static type checkers (`mypy`, `pyright`) analyze your type hints **before execution**, catching `None` crashes and mismatched dict types instantly in your editor. Combined with `pytest`, you get fearless refactoring.

## Modern Python Typing & `Protocol`

```python
from typing import Protocol

class Exportable(Protocol):
    def to_markdown(self) -> str: ...

def render_bundle(items: list[Exportable], title: str | None = None) -> str:
    header = f"# {title}\n\n" if title else ""
    return header + "\n".join(item.to_markdown() for item in items)
```

`Protocol` enables **structural subtyping**: any class implementing `.to_markdown() -> str` works automatically without inheriting from a shared base class.

## Parameterized Testing With `pytest`

Instead of copy-pasting five near-identical test functions, `@pytest.mark.parametrize` runs one clean test across an entire matrix of inputs and edge cases.

```python
# pricing.py
def apply_coupon(price: float, percent: float) -> float:
    if price < 0 or not 0 <= percent <= 100:
        raise ValueError("Invalid price or discount percent")
    return round(price * (1 - percent / 100), 2)
```

```python
# test_pricing.py
import pytest
from pricing import apply_coupon

@pytest.mark.parametrize("price,percent,expected", [
    (100.0, 20.0, 80.0),
    (50.0, 0.0, 50.0),
    (49.99, 100.0, 0.0),
])
def test_apply_coupon_valid(price, percent, expected):
    assert apply_coupon(price, percent) == expected

def test_apply_coupon_rejects_bad_percent():
    with pytest.raises(ValueError, match="Invalid price"):
        apply_coupon(100.0, 120.0)
```

## Fixtures for Clean Test Setup

```python
@pytest.fixture
def sample_users():
    return [{"name": "Asha", "active": True}, {"name": "Ravi", "active": False}]

def test_active_count(sample_users):
    assert sum(1 for u in sample_users if u["active"]) == 1
```

## Watch Out: Mixing `assert` With Production Validation

Never use Python's `assert x > 0` to validate user input in production code—running `python -O` strips all `assert` statements out! Keep `assert` strictly for tests and raise `ValueError` / `TypeError` in real code.

## Key Takeaways

- Static type checkers (`mypy`, `pyright`) catch `None` bugs and mismatched data shapes before code ever runs.
- `typing.Protocol` provides **structural subtyping** (duck typing with static checks) without forcing classes into a shared inheritance tree.
- `pytest` fixtures (`@pytest.fixture`, `tmp_path`) and `@pytest.mark.parametrize` eliminate repetitive setup and cover edge cases cleanly.
- Never use `assert` for production input validation (`python -O` strips assertions); raise `ValueError` or `TypeError` instead.

## Related Chapters

- [Classes, Inheritance & Dataclasses](/book/python/09-oop-dataclasses) — pair typed `@dataclass` models with `pytest` suites.
- [Modern Python (3.10–3.14)](/book/python/modern-python) — use modern `X | Y` unions, `type` aliases, and `[T]` generics.
- [Capstone: CLI Expense Tracker](/book/python/capstone-expense-tracker) — see `tmp_path` testing applied to a real SQLite CLI app.

## Practice

1. Annotate a function `group_by_tag(records: list[tuple[str, str]]) -> dict[str, list[str]]` and verify it with `mypy` or `pyright`.
2. Write parameterized `pytest` tests for a password strength checker covering short, missing-digit, and valid passwords.
3. Use `pytest`'s built-in `tmp_path` fixture to test a function that reads and writes a JSON file.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`defaultdict(list)` returns a subtype of `dict[str, list[str]]`, which type-checks cleanly under `mypy` and `pyright`:

```python
from collections import defaultdict

def group_by_tag(records: list[tuple[str, str]]) -> dict[str, list[str]]:
    grouped: dict[str, list[str]] = defaultdict(list)
    for tag, item in records:
        grouped[tag].append(item)
    return dict(grouped)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Put both valid and invalid edge cases into one `@pytest.mark.parametrize` table:

```python
import pytest

def is_strong_password(pw: str) -> bool:
    return len(pw) >= 8 and any(ch.isdigit() for ch in pw)

@pytest.mark.parametrize("pw,expected", [
    ("abc1", False),       # too short
    ("abcdefgh", False),   # missing digit
    ("secret99", True),    # valid
])
def test_password_strength(pw: str, expected: bool) -> None:
    assert is_strong_password(pw) is expected
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`tmp_path` gives every test an isolated temporary `pathlib.Path` directory that `pytest` cleans up automatically:

```python
import json
from pathlib import Path

def save_and_load(path: Path, payload: dict) -> dict:
    path.write_text(json.dumps(payload), encoding="utf-8")
    return json.loads(path.read_text(encoding="utf-8"))

def test_json_roundtrip(tmp_path: Path) -> None:
    target = tmp_path / "settings.json"
    data = {"theme": "dark", "retries": 3}
    assert save_and_load(target, data) == data
```

</details>
