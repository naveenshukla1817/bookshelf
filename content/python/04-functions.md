---
title: "05. Functions & Scope"
order: 5
readTime: "11 min"
level: "Beginner"
---

# Functions & Scope

Why does `def add_item(x, items=[]):` mysteriously remember items from earlier calls—even when you didn't pass a list the second time?

## The Mental Model: Mini-Machines With Private Workspaces

Think of a function as a kitchen blender: ingredients go in (parameters), work happens inside a private local scope, and a finished value comes out (`return`). Variables created inside the function vanish the moment it returns, keeping the rest of your program clean.

```python
def calculate_total(price: float, tax_rate: float = 0.18) -> float:
    """Return final price including tax."""
    return round(price * (1 + tax_rate), 2)

print(calculate_total(100))            # 118.0
print(calculate_total(100, tax_rate=0.05))  # 105.0
```

A function with no `return` statement returns `None` automatically.

## Flexible Arguments: `*args` and `**kwargs`

- `*args` collects extra positional arguments into a `tuple`.
- `**kwargs` collects extra keyword arguments into a `dict`.

```python
def log_event(event_name, *tags, **meta):
    print("Event:", event_name)
    print("Tags:", tags)
    print("Meta:", meta)

log_event("signup", "web", "mobile", country="IN", plan="pro")
```

## Scope and the LEGB Lookup Rule

When Python sees a variable name, it searches four scopes in strict order:
1. **L**ocal (inside current function)
2. **E**nclosing (outer function, for nested functions)
3. **G**lobal (top level of the module)
4. **B**uilt-in (`len`, `print`, `sum`)

```python
discount = 10  # Global

def apply_discount(price):
    # Reading global is fine; modifying it without `global` creates a new local!
    return max(0, price - discount)
```

Avoid mutating `global` state inside functions—return new values instead so functions stay predictable and easy to test.

## Watch Out: The Mutable Default Argument Trap

Default argument expressions are evaluated **once** when `def` executes—NOT every time the function is called! If the default is a list `[]` or dict `{}`, every call shares the exact same object.

```python
# BUG: same list reused across every call!
def bad_append(item, bucket=[]):
    bucket.append(item)
    return bucket

# FIX: use None sentinel and create a fresh list inside
def safe_append(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
```

## Lambda Functions

Use `lambda` only for tiny one-line callbacks like sorting keys; use `def` for anything worth naming.

```python
users = [("Asha", 24), ("Ravi", 19), ("Kiran", 22)]
users.sort(key=lambda u: u[1])
print(users)  # [('Ravi', 19), ('Kiran', 22), ('Asha', 24)]
```

## Practice

1. Write `summarize_order(customer, *items, discount=0)` that returns a formatted summary string.
2. Reproduce the mutable default bug in Python and verify that switching to `None` fixes it.
3. Sort a list of dictionaries `[{"name": "JS", "chapters": 12}, {"name": "C", "chapters": 12}]` by `"name"` using a `lambda`.
