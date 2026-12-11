---
title: "17. Smart Pointers & RAII"
order: 17
readTime: "11 min"
level: "Advanced"
---

# Smart Pointers & RAII

In modern C++, why should you almost **never** write `new` or `delete` directly—and how can two `std::shared_ptr` objects pointing at each other quietly leak memory forever?

## The Mental Model: Ownership Lives Inside Smart Wrappers (RAII)

**RAII** (Resource Acquisition Is Initialization) ties resource lifetime (heap memory, files, mutexes) directly to an object's scope. When a `std::unique_ptr` leaves scope—even via an early `return` or exception—its destructor calls `delete` automatically.

## The Three Smart Pointers (`<memory>`)

```cpp
#include <iostream>
#include <memory>

struct Node {
    int id;
    std::weak_ptr<Node> peer;  // non-owning observer breaks reference cycles!
    explicit Node(int i) : id(i) {}
    ~Node() { std::cout << "Destroyed Node " << id << "\n"; }
};

int main() {
    // 1. Default choice: single exclusive owner, ZERO overhead over raw pointer!
    auto p = std::make_unique<Node>(1);

    // Transfer ownership explicitly with std::move:
    std::unique_ptr<Node> p2 = std::move(p);  // p is now nullptr

    // 2. Shared ownership (reference counted):
    auto a = std::make_shared<Node>(2);
    auto b = std::make_shared<Node>(3);
    a->peer = b;
    b->peer = a;  // weak_ptr prevents cycle leak!

    if (auto locked = a->peer.lock()) {
        std::cout << "Peer alive: " << locked->id << "\n";
    }
}
```

## Ownership Rules of Thumb

1. **No heap needed?** Just use a normal stack/value variable (`Node n(1);`)!
2. **Need heap / polymorphism with one owner?** `std::make_unique<T>(...)` (90% of smart pointers).
3. **True shared lifetime?** `std::make_shared<T>(...)`—and break back-edges with `std::weak_ptr`.
4. **Function just borrowing an object without owning it?** Pass a raw reference `const Node &` or non-owning raw pointer `Node *`.

## Watch Out: `std::shared_ptr` Cycles & `new` Outside `make_unique`

If `a->next = b` and `b->next = a` are both `shared_ptr`, their reference counts stay at `1` forever when `main()` ends—neither destructor ever runs! Use `std::weak_ptr` for parent/back-links and always construct with `std::make_unique` / `std::make_shared`.

## Practice

1. Create a factory function `std::unique_ptr<Shape> make_shape(bool circle)` returning polymorphic objects safely.
2. Demonstrate moving a `std::unique_ptr` into a `std::vector` using `std::move`.
3. Build two nodes pointing to each other with `shared_ptr` vs `weak_ptr` and observe the destructor logs!
