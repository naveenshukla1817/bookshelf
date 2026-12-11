---
title: "11. Inheritance & Polymorphism"
order: 11
readTime: "12 min"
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

## Watch Out: Object Slicing!

If you write `std::vector<Shape>` (Wait—abstract `Shape` won't even compile!) or `void print(Base b)` by **value** and pass a `Derived` object, C++ **slices off** all `Derived` fields and turns it into a plain `Base`! Polymorphism only works through **pointers** (`std::unique_ptr<Shape>`) or **references** (`const Shape &`).

## Practice

1. Create an abstract `Serializer` base class (`virtual std::string encode() const = 0;`) with `JsonSerializer` and `CsvSerializer` subclasses.
2. Store heterogeneous shapes in `std::vector<std::unique_ptr<Shape>>` and sum all areas in a range loop.
3. Explain why `virtual ~Base() = default;` is mandatory when deleting a `Derived` object through a `Base *` pointer.
