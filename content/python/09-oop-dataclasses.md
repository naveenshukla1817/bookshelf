---
title: "16. Classes, Inheritance & Dataclasses"
order: 16
readTime: "4 min"
level: "Intermediate"
---

# Classes, Inheritance & Dataclasses

Why do two `Book("Python", 200) == Book("Python", 200)` objects evaluate to `False` in a regular Python class—and how does a single `@dataclass` decorator fix that while cutting 70% of your boilerplate?

## The Mental Model: Blueprints vs. Live Instances

A `class` is an architect's blueprint; an **object (instance)** is a real house built from it. Methods receive `self` so each house knows *its own* balance, owner, or state without colliding with neighboring houses.

```python
class BankAccount:
    def __init__(self, owner: str, balance: float = 0.0) -> None:
        self.owner = owner
        self._balance = balance  # single underscore = internal by convention

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount

    @property
    def balance(self) -> float:
        return self._balance  # read-only computed/protected access

    def __repr__(self) -> str:
        return f"BankAccount(owner={self.owner!r}, balance={self._balance:.2f})"
```

## Inheritance, `super()`, and Composition

```python
class SavingsAccount(BankAccount):
    def __init__(self, owner: str, balance: float = 0.0, rate: float = 0.04) -> None:
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self) -> None:
        self.deposit(self._balance * self.rate)
```

Use inheritance only for true *"is-a"* relationships (`SavingsAccount` is a `BankAccount`). For everything else—like a `Library` containing `Book` objects—prefer **composition** (*"has-a"*), which keeps code modular.

## Dataclasses: Clean Value Objects

By default, plain classes compare memory addresses (`id(a) == id(b)`). `@dataclass` automatically writes `__init__`, `__repr__`, and value-based `__eq__`.

```python
from dataclasses import dataclass, field

@dataclass(frozen=True)  # frozen=True makes instances immutable & hashable!
class CourseChapter:
    title: str
    order: int
    tags: tuple[str, ...] = field(default_factory=tuple)

c1 = CourseChapter("OOP", 9, ("python",))
c2 = CourseChapter("OOP", 9, ("python",))
print(c1 == c2)  # True!
```

## Watch Out: Mutable Fields Inside `@dataclass`

Writing `tags: list[str] = []` inside a `@dataclass` raises `ValueError: mutable default`. Always use `tags: list[str] = field(default_factory=list)` so each instance gets its own fresh list.

## Key Takeaways

- Classes bundle data and behavior using `self` per instance; use `@property` for read-only or validated attribute access.
- Use inheritance (`super().__init__(...)`) only for true *"is-a"* relationships, and prefer **composition** (*"has-a"*) for flexible design.
- `@dataclass` auto-generates `__init__`, `__repr__`, and value-based `__eq__`, while `@dataclass(frozen=True)` makes instances immutable and hashable.
- Always declare mutable defaults on dataclasses with `field(default_factory=list)` rather than `= []`.

## Related Chapters

- [OOP Part 2: Dunders, ABC & Enums](/book/python/oop-part-2) — explore operator overloading, abstract base classes, and MRO.
- [Type Hints & Testing with pytest](/book/python/11-typing-testing) — combine dataclasses with `Protocol` and parameterized tests.
- [Capstone: CLI Expense Tracker](/book/python/capstone-expense-tracker) — use a frozen `Expense` dataclass inside a real SQLite CLI app.

## Practice

1. Build a `Rectangle` class with `width`, `height`, and read-only `@property` attributes `area` and `perimeter`.
2. Convert a plain `Product` class (`name`, `price`, `tags`) into a `@dataclass` using `field(default_factory=list)`.
3. Implement `__str__` vs `__repr__` on an `Account` class and check what `print(acc)` vs `print([acc])` displays.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Expose `area` and `perimeter` with `@property` without setters so they compute dynamically and stay read-only:

```python
class Rectangle:
    def __init__(self, width: float, height: float) -> None:
        self.width = width
        self.height = height

    @property
    def area(self) -> float:
        return self.width * self.height

    @property
    def perimeter(self) -> float:
        return 2 * (self.width + self.height)

r = Rectangle(4, 5)
print(r.area, r.perimeter)  # 20 18
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Using `field(default_factory=list)` ensures every `Product` gets its own independent `tags` list:

```python
from dataclasses import dataclass, field

@dataclass
class Product:
    name: str
    price: float
    tags: list[str] = field(default_factory=list)

p1 = Product("Keyboard", 79.0)
p2 = Product("Mouse", 39.0)
p1.tags.append("wireless")
print(p1, p2)  # p2.tags remains []
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`print(acc)` calls `__str__` (human-friendly text), while printing a container like `print([acc])` calls `__repr__` (unambiguous developer representation) on each element:

```python
class Account:
    def __init__(self, owner: str, balance: float) -> None:
        self.owner = owner
        self.balance = balance

    def __str__(self) -> str:
        return f"{self.owner}: ${self.balance:.2f}"

    def __repr__(self) -> str:
        return f"Account(owner={self.owner!r}, balance={self.balance!r})"

acc = Account("Asha", 120.5)
print(acc)    # Asha: $120.50
print([acc])  # [Account(owner='Asha', balance=120.5)]
```

</details>
