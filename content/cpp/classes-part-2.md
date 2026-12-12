---
title: "10. Classes Part 2: Operators, Static & Friends"
order: 10
readTime: "3 min"
level: "Intermediate"
---

# Classes Part 2: Operators, Static & Friends

How can you write `std::cout << vecA + vecB` on your own custom `Vec2` class—and why does `operator<<` have to be a `friend` non-member function instead of a regular class method?

## The Mental Model: Making User Types Feel Built-In

C++ lets your classes behave like native `int` or `std::string` types: `static` members share state across all instances, `enum class` prevents unscoped integer leaks, and operator overloading turns `a.add(b)` into `a + b`.

## `static` Members and `enum class`

- `static` data members belong to the **class itself**, not individual objects (great for instance counters or shared constants).
- `enum class` keeps enumerators scoped (`Status::Ready`, not `Ready`) and stops accidental conversion to `int`.

```cpp
#include <iostream>

enum class Color { Red, Green, Blue };

class Widget {
    inline static int alive_count_ = 0;  // C++17 inline static (no .cpp definition needed!)
    Color color_;
public:
    explicit Widget(Color c) : color_(c) { ++alive_count_; }
    ~Widget() { --alive_count_; }

    static int alive_count() { return alive_count_; }
};
```

## Copy Constructor, Operator Overloading & `friend`

Why is `operator<<` a `friend`? Because in `std::cout << v`, `std::cout` is on the **left**! A member function always puts `*this` on the left (`v << std::cout`), which is backwards. Marking a non-member function `friend` grants it access to `private` fields:

```cpp
#include <iostream>

class Vec2 {
    double x_, y_;
public:
    Vec2(double x = 0, double y = 0) : x_(x), y_(y) {}

    // Copy constructor (defaulted here, shown for clarity)
    Vec2(const Vec2 &other) = default;

    Vec2 operator+(const Vec2 &rhs) const {
        return Vec2(x_ + rhs.x_, y_ + rhs.y_);
    }

    bool operator==(const Vec2 &rhs) const {
        return x_ == rhs.x_ && y_ == rhs.y_;
    }

    friend std::ostream &operator<<(std::ostream &os, const Vec2 &v) {
        return os << "(" << v.x_ << ", " << v.y_ << ")";
    }
};
```

## Watch Out: Mutating Inside `operator+` or Forgetting `const`

1. `a + b` must **never** modify `a` or `b`! Return a brand-new `Vec2` by value and mark `operator+` as `const`.
2. Returning `std::ostream &` (by reference, not `void`) from `operator<<` is mandatory so chaining like `std::cout << v1 << "\n"` compiles.

## Key Takeaways

- Use `enum class` instead of unscoped `enum` to keep enumerators scoped and prevent accidental implicit conversions to `int`.
- C++17 `inline static` data members let you initialize class-wide counters or constants directly inside the class definition.
- Overload binary operators like `+` as `const` methods (or non-members) that return a new value without mutating either operand.
- Implement `operator<<` as a `friend` non-member function returning `std::ostream &` so `std::cout << a << b` chains cleanly.

## Related Chapters

- [09. Classes & Objects](/book/cpp/05-classes-objects)
- [11. Inheritance & Polymorphism](/book/cpp/06-inheritance-polymorphism)
- [25. C++20/23 Extras](/book/cpp/cpp20-23-extras)

## Practice

1. Add `operator-` and `operator!=` to `Vec2` and test `Vec2 c = a + b;`.
2. Add an `inline static int total_created` counter to a `Packet` class and verify it increments across objects.
3. Convert an old unscoped `enum Mode { Fast, Safe };` into an `enum class Mode` and see how it blocks `int x = Fast;`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
Vec2 operator-(const Vec2 &rhs) const {
    return Vec2(x_ - rhs.x_, y_ - rhs.y_);
}

bool operator!=(const Vec2 &rhs) const {
    return !(*this == rhs);
}
```

In C++20, defining `operator==` automatically synthesizes `operator!=` for you as well!

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>

class Packet {
    inline static int total_created_ = 0;
public:
    Packet() { ++total_created_; }
    static int total_created() { return total_created_; }
};

int main() {
    Packet p1, p2, p3;
    std::cout << Packet::total_created() << "\n";  // 3
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
enum class Mode { Fast, Safe };

int main() {
    Mode m = Mode::Fast;
    // int x = Fast;        // Compile error: `Fast` is scoped inside `Mode`
    // int y = Mode::Fast;  // Compile error: no implicit conversion to `int`
    int z = static_cast<int>(m);  // Explicit cast works when needed
}
```

</details>
