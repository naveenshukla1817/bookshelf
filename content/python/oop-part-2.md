---
title: "17. OOP Part 2: Dunders, ABC & Enums"
order: 17
readTime: "6 min"
level: "Advanced"
---

# OOP Part 2: Dunders, ABC & Enums

How can your custom `Money(10, "USD") + Money(5, "USD")` expression work seamlessly with `+`, `==`, and `len()` just like built-in Python types—and how does Python decide which parent method wins in multiple inheritance?

## The Mental Model: Python's Data Model Protocol

Python's syntax (`+`, `==`, `len(x)`, `str(x)`) doesn't rely on special compiler magic—it delegates directly to **dunder** (double-underscore) methods on your class. Implement those hooks, and your objects feel native to Python.

| Syntax / Feature | Dunder / Construct | Purpose |
| :--- | :--- | :--- |
| `len(obj)`, `obj == other`, `a + b` | `__len__`, `__eq__`, `__add__` | Operator & built-in overloading |
| Alternative constructors | `@classmethod` | Build instances from JSON, strings, etc. |
| Utility helper on a class | `@staticmethod` | Namespace helper needing neither `self` nor `cls` |
| Fixed set of valid choices | `enum.Enum` | Replace magic strings (`"PENDING"`) safely |
| Enforced interface contract | `abc.ABC` + `@abstractmethod` | Prevent instantiating incomplete subclasses |

## Dunder Methods & Operator Overloading

```python
class Cart:
    def __init__(self, items: list[str]) -> None:
        self.items = list(items)

    def __len__(self) -> int:
        return len(self.items)

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Cart):
            return NotImplemented
        return self.items == other.items

    def __add__(self, other: "Cart") -> "Cart":
        return Cart(self.items + other.items)


combined = Cart(["book"]) + Cart(["pen"])
print(len(combined), combined == Cart(["book", "pen"]))  # 2 True
```

## `@classmethod`, `@staticmethod`, `Enum`, and `ABC`

```python
from abc import ABC, abstractmethod
from enum import Enum

class Status(Enum):
    PENDING = "pending"
    PAID = "paid"

class PaymentGateway(ABC):
    @abstractmethod
    def charge(self, amount: float) -> Status:
        """Every subclass MUST implement charge()."""

class StripeGateway(PaymentGateway):
    @classmethod
    def from_env(cls) -> "StripeGateway":
        return cls()  # respects subclasses!

    @staticmethod
    def is_valid_amount(amount: float) -> bool:
        return amount > 0

    def charge(self, amount: float) -> Status:
        return Status.PAID if self.is_valid_amount(amount) else Status.PENDING
```

## Multiple Inheritance & MRO (`super()`)

When a class inherits from multiple parents (`class C(A, B):`), Python computes a deterministic **Method Resolution Order (MRO)** using C3 linearization. Inspect it anytime with `C.__mro__`. Calling `super()` does **not** mean "call my parent"—it means **"call the next class in the MRO chain"**, allowing cooperative mixins to work cleanly.

```diagram
{
  "type": "tree",
  "title": "OOP Inheritance & MRO Tree",
  "caption": "C3 linearization resolves diamond inheritance D(B, C) as D -> B -> C -> A -> object, visiting each base class once.",
  "nodes": [
    { "id": "obj", "label": "object", "sub": "MRO #5 (base)", "x": 270, "y": 40, "tone": "default" },
    { "id": "A", "label": "Class A", "sub": "MRO #4", "x": 270, "y": 125, "tone": "accent" },
    { "id": "B", "label": "Class B(A)", "sub": "MRO #2", "x": 140, "y": 215, "tone": "amber" },
    { "id": "C", "label": "Class C(A)", "sub": "MRO #3", "x": 400, "y": 215, "tone": "emerald" },
    { "id": "D", "label": "Class D(B, C)", "sub": "MRO #1 (start)", "x": 270, "y": 305, "tone": "rose" }
  ],
  "edges": [
    { "from": "D", "to": "B", "directed": true, "tone": "amber", "label": "1st" },
    { "from": "D", "to": "C", "directed": true, "tone": "default", "label": "2nd" },
    { "from": "B", "to": "A", "directed": true, "tone": "default" },
    { "from": "C", "to": "A", "directed": true, "tone": "default" },
    { "from": "A", "to": "obj", "directed": true, "tone": "accent" }
  ]
}
```

## Watch Out: Returning `False` Instead of `NotImplemented` in `__eq__`

In `__eq__`, if `other` is an unrelated type, return `NotImplemented`—**not** `False`. Returning `NotImplemented` tells Python to try `other.__eq__(self)` next, keeping equality symmetric (`a == b` and `b == a` agree).

## Key Takeaways

- Dunder methods (`__len__`, `__eq__`, `__add__`) hook your custom classes directly into Python's built-in operators and functions.
- Return `NotImplemented` (not `False`) from `__eq__` for unrelated types so Python can delegate to the other operand's `__eq__`.
- Use `enum.Enum` for fixed domain choices, `@classmethod` for subclass-aware alternate constructors, and `abc.ABC` + `@abstractmethod` to enforce interface contracts.
- Multiple inheritance follows C3 **MRO** (`cls.__mro__`), where `super()` delegates to the next class in the linearized chain.

## Related Chapters

- [Classes, Inheritance & Dataclasses](/book/python/09-oop-dataclasses) — review single inheritance, `@property`, and `@dataclass`.
- [Type Hints & Testing with pytest](/book/python/11-typing-testing) — compare `abc.ABC` nominal contracts with structural `Protocol` typing.
- [Iterators, Generators & Decorators](/book/python/10-iterators-generators-decorators) — see how `__iter__` and `__next__` dunders power Python iteration.

## Practice

1. Create a `Vector(x, y)` class implementing `__add__`, `__eq__`, and `__repr__`.
2. Define a `Role(Enum)` (`ADMIN`, `EDITOR`, `VIEWER`) and verify that comparing `Role.ADMIN == "ADMIN"` is `False` (type-safe!).
3. Build an `ABC` called `Exporter` with `@abstractmethod def export(self, data: dict) -> str` and implement `JsonExporter` and `CsvExporter`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Return `NotImplemented` when `other` is not a `Vector` so equality and addition stay type-safe:

```python
class Vector:
    def __init__(self, x: float, y: float) -> None:
        self.x, self.y = x, y

    def __add__(self, other: object) -> "Vector":
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __repr__(self) -> str:
        return f"Vector({self.x}, {self.y})"

print(Vector(1, 2) + Vector(3, 4) == Vector(4, 6))  # True
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Standard `Enum` members are distinct objects, preventing accidental string-to-enum matches:

```python
from enum import Enum

class Role(Enum):
    ADMIN = "admin"
    EDITOR = "editor"
    VIEWER = "viewer"

print(Role.ADMIN == "ADMIN")      # False
print(Role.ADMIN.value == "admin")  # True
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Attempting to instantiate `Exporter()` directly raises `TypeError` until a subclass implements `.export()`:

```python
from abc import ABC, abstractmethod
import json

class Exporter(ABC):
    @abstractmethod
    def export(self, data: dict) -> str:
        """Serialize data into a target text format."""

class JsonExporter(Exporter):
    def export(self, data: dict) -> str:
        return json.dumps(data)

class CsvExporter(Exporter):
    def export(self, data: dict) -> str:
        headers = ",".join(data.keys())
        values = ",".join(str(v) for v in data.values())
        return f"{headers}\n{values}"
```

</details>
