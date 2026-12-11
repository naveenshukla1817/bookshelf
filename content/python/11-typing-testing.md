---
title: "19. Type Hints & Testing with pytest"
order: 19
readTime: "11 min"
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

## Practice

1. Annotate a function `group_by_tag(records: list[tuple[str, str]]) -> dict[str, list[str]]` and verify it with `mypy` or `pyright`.
2. Write parameterized `pytest` tests for a password strength checker covering short, missing-digit, and valid passwords.
3. Use `pytest`'s built-in `tmp_path` fixture to test a function that reads and writes a JSON file.
