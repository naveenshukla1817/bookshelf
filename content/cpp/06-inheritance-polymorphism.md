---
title: "11. Inheritance & Polymorphism"
order: 11
readTime: "4 min"
level: "Intermediate"
---

# Inheritance & Polymorphism

Why does calling `shapePtr->area()` invoke the *base* class method in C++ unless you explicitly write `virtual`—and why can forgetting `virtual ~Shape()` leak derived-class memory?

## The Mental Model: Static Dispatch by Default, Virtual Tables Opt-In

C++ adheres to *"don't pay for what you don't use."* Non-virtual methods resolve at compile time based on pointer type (zero overhead). Mark a base method **`virtual`** to enable runtime dynamic dispatch (**vtable**), and always mark base destructors **`virtual`** whenever inheriting polymorphically!

```cpp
#include <iostream>
#include <memory>
#include <vector>

class Shape {
public:
    virtual double area() const = 0;  // pure virtual -> abstract interface!
    virtual ~Shape() = default;       // REQUIRED so derived destructors run!
};

class Circle final : public Shape {
    double r_;
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
};

class Rect final : public Shape {
    double w_, h_;
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
};
```

- Always write `override` on derived methods: if you misspell a signature (`double area()` missing `const`), the compiler catches it immediately instead of silently creating an unrelated function!

```diagram
{
  "type": "memory",
  "title": "Virtual Table (vptr -> vtable) Dispatch",
  "caption": "Each polymorphic Circle object stores a hidden __vptr pointing to Circle's read-only vtable so s->area() resolves dynamically at runtime.",
  "regions": [
    {
      "name": "Caller Stack",
      "cells": [
        { "id": "sp", "addr": "0x7ff0", "label": "Shape *s", "value": "0x3010", "tone": "amber" }
      ]
    },
    {
      "name": "Heap Circle Object",
      "cells": [
        { "id": "vptr", "addr": "0x3010", "label": "__vptr", "value": "0x9000", "tone": "accent" },
        { "id": "rad", "addr": "0x3018", "label": "double r_", "value": "5.0", "tone": "default" }
      ]
    },
    {
      "name": "Circle vtable (.rodata)",
      "cells": [
        { "id": "vt0", "addr": "0x9000", "label": "[0] area()", "value": "Circle::area", "tone": "emerald" },
        { "id": "vt1", "addr": "0x9008", "label": "[1] ~Shape()", "value": "Circle::~", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "sp", "to": "vptr", "label": "s->area()" },
    { "from": "vptr", "to": "vt0", "label": "dynamic lookup" }
  ]
}
```

## Watch Out: Object Slicing!

If you write `std::vector<Shape>` (Wait—abstract `Shape` won't even compile!) or `void print(Base b)` by **value** and pass a `Derived` object, C++ **slices off** all `Derived` fields and turns it into a plain `Base`! Polymorphism only works through **pointers** (`std::unique_ptr<Shape>`) or **references** (`const Shape &`).

## Key Takeaways

- C++ uses static dispatch by default; mark base methods `virtual` to opt into runtime vtable dispatch.
- Always declare `virtual ~Base() = default;` on polymorphic base classes so deleting via a base pointer invokes the derived destructor first.
- Use `override` on derived methods and `final` when a class or method should not be overridden further.
- Pass polymorphic objects by pointer (`std::unique_ptr<Base>`) or reference (`const Base &`), never by value, to prevent object slicing.

## Related Chapters

- [12. Inheritance Part 2: Protected, Casting & Hierarchy](/book/cpp/inheritance-part-2)
- [17. Smart Pointers & RAII](/book/cpp/09-smart-pointers)
- [Java: Inheritance & Interfaces](/book/java/06-inheritance-interfaces)

## Practice

1. Create an abstract `Serializer` base class (`virtual std::string encode() const = 0;`) with `JsonSerializer` and `CsvSerializer` subclasses.
2. Store heterogeneous shapes in `std::vector<std::unique_ptr<Shape>>` and sum all areas in a range loop.
3. Explain why `virtual ~Base() = default;` is mandatory when deleting a `Derived` object through a `Base *` pointer.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <string>

class Serializer {
public:
    virtual std::string encode() const = 0;
    virtual ~Serializer() = default;
};

class JsonSerializer final : public Serializer {
public:
    std::string encode() const override { return "{\"ok\":true}"; }
};

class CsvSerializer final : public Serializer {
public:
    std::string encode() const override { return "ok,true"; }
};
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <memory>
#include <vector>

double total_area(const std::vector<std::unique_ptr<Shape>> &shapes) {
    double sum = 0.0;
    for (const auto &s : shapes) {
        sum += s->area();
    }
    return sum;
}
```

Storing `std::unique_ptr<Shape>` avoids object slicing and cleans up each derived shape automatically when the vector is destroyed.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Without `virtual` on `~Base()`, `delete base_ptr;` performs static dispatch and runs **only** `~Base()`, skipping `~Derived()`. Any resources owned by `Derived` (heap memory, file handles, sockets) leak and the C++ standard classifies the deletion as **Undefined Behavior**.

</details>
