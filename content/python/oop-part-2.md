---
title: "17. OOP Part 2: Dunders, ABC & Enums"
order: 17
readTime: "12 min"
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

## Watch Out: Returning `False` Instead of `NotImplemented` in `__eq__`

In `__eq__`, if `other` is an unrelated type, return `NotImplemented`—**not** `False`. Returning `NotImplemented` tells Python to try `other.__eq__(self)` next, keeping equality symmetric (`a == b` and `b == a` agree).

## Practice

1. Create a `Vector(x, y)` class implementing `__add__`, `__eq__`, and `__repr__`.
2. Define a `Role(Enum)` (`ADMIN`, `EDITOR`, `VIEWER`) and verify that comparing `Role.ADMIN == "ADMIN"` is `False` (type-safe!).
3. Build an `ABC` called `Exporter` with `@abstractmethod def export(self, data: dict) -> str` and implement `JsonExporter` and `CsvExporter`.
