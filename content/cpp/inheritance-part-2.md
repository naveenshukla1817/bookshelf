---
title: "12. Inheritance Part 2: Protected, Casting & Hierarchy"
order: 12
readTime: "12 min"
level: "Intermediate"
---

# Inheritance Part 2: Protected, Casting & Hierarchy

When a `Derived` object is created, which constructor runs first—`Base` or `Derived`—and how does C++'s **`virtual` inheritance** prevent a class from accidentally containing *two* copies of its grandparent?

## The Mental Model: Layered Construction & Safe Downcasting

Inheritance builds objects like an onion from the **inside out**: `Base` constructs first so `Derived` can safely rely on base fields, and destructors peel the onion in **reverse order** (`~Derived` then `~Base`).

## `protected` Access and Construction Order

`protected` members are hidden from the outside world (like `private`), yet readable by subclasses:

```cpp
#include <iostream>
#include <string>

class Entity {
protected:
    std::string id_;  // accessible in subclasses, hidden from callers
public:
    explicit Entity(std::string id) : id_(std::move(id)) {
        std::cout << "1. Entity constructed\n";
    }
    virtual ~Entity() { std::cout << "4. Entity destroyed\n"; }
};

class Player : public Entity {
public:
    explicit Player(std::string id) : Entity(std::move(id)) {
        std::cout << "2. Player constructed (" << id_ << ")\n";
    }
    ~Player() override { std::cout << "3. Player destroyed\n"; }
};
```

## Multiple Inheritance & The Diamond Problem

If `Scanner` and `Printer` both inherit from `Device`, then `AllInOne : public Scanner, public Printer` inherits **two separate `Device` subobjects**! Using `virtual public Device` merges them into one shared grandparent:

```cpp
struct Device { int id = 1; virtual ~Device() = default; };
struct Scanner : virtual public Device {};
struct Printer : virtual public Device {};
struct AllInOne : public Scanner, public Printer {};

// Now `all.id` is unambiguous—only ONE `Device` exists!
```

## `static_cast` vs. `dynamic_cast`

| Cast | Checked When? | Use Case | Failure Behavior |
| :--- | :--- | :--- | :--- |
| `static_cast<T>(x)` | Compile time | Numeric conversions, upcasts, known downcasts | Undefined Behavior if wrong downcast |
| `dynamic_cast<T*>(p)` | Runtime (RTTI) | Safe polymorphic downcasting (`virtual` base needed) | Returns `nullptr` (or throws `std::bad_cast` for refs) |

```cpp
Entity *e = new Player("p1");
if (auto *p = dynamic_cast<Player *>(e)) {
    // Safely confirmed `e` actually points to a Player!
}
delete e;
```

## Watch Out: Calling `virtual` Methods Inside Constructors

Inside `Entity::Entity()`, the `Player` part of the object **does not exist yet**! Calling a `virtual` function inside a constructor or destructor always calls the *current* class's version, never the derived override.

## Practice

1. Run the `Entity` / `Player` example inside `{ Player p("hero"); }` to observe the exact `1 -> 2 -> 3 -> 4` lifecycle output.
2. Remove `virtual` from `Scanner` and `Printer` in the diamond example and read the compiler error on `all.id`.
3. Write a base `Shape*` pointer holding a `Circle` and test `dynamic_cast<Rectangle*>(shape)` returning `nullptr`.
