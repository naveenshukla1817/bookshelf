---
title: "17. Smart Pointers & RAII"
order: 17
readTime: "4 min"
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

```diagram
{
  "type": "memory",
  "title": "unique_ptr Exclusive vs shared_ptr Control Block",
  "caption": "unique_ptr owns a heap object directly with zero extra allocation, while shared_ptr instances coordinate lifetime through a reference-counted control block.",
  "regions": [
    {
      "name": "Stack Smart Pointers",
      "cells": [
        { "id": "up", "label": "unique_ptr p", "value": "0x4020", "tone": "emerald" },
        { "id": "sp1", "label": "shared_ptr a", "value": "0x5010", "tone": "amber" },
        { "id": "sp2", "label": "shared_ptr b", "value": "0x5010", "tone": "amber" }
      ]
    },
    {
      "name": "Control / Ownership",
      "cells": [
        { "id": "direct", "label": "Direct Owner", "value": "0 ctrl blk", "tone": "emerald" },
        { "id": "ctrl", "addr": "0x5080", "label": "Ctrl Block", "value": "use:2 weak:0", "tone": "accent" }
      ]
    },
    {
      "name": "Heap Objects",
      "cells": [
        { "id": "n1", "addr": "0x4020", "label": "Node(1)", "value": "unique", "tone": "emerald" },
        { "id": "n2", "addr": "0x5010", "label": "Node(2)", "value": "shared", "tone": "amber" }
      ]
    }
  ],
  "pointers": [
    { "from": "up", "to": "direct", "label": "exclusive" },
    { "from": "direct", "to": "n1", "label": "0 overhead" },
    { "from": "sp1", "to": "ctrl", "label": "shared" },
    { "from": "sp2", "to": "ctrl", "label": "ref++" },
    { "from": "ctrl", "to": "n2", "label": "owns" }
  ]
}
```

1. **No heap needed?** Just use a normal stack/value variable (`Node n(1);`)!
2. **Need heap / polymorphism with one owner?** `std::make_unique<T>(...)` (90% of smart pointers).
3. **True shared lifetime?** `std::make_shared<T>(...)`—and break back-edges with `std::weak_ptr`.
4. **Function just borrowing an object without owning it?** Pass a raw reference `const Node &` or non-owning raw pointer `Node *`.

## Watch Out: `std::shared_ptr` Cycles & `new` Outside `make_unique`

If `a->next = b` and `b->next = a` are both `shared_ptr`, their reference counts stay at `1` forever when `main()` ends—neither destructor ever runs! Use `std::weak_ptr` for parent/back-links and always construct with `std::make_unique` / `std::make_shared`.

## Key Takeaways

- RAII binds heap cleanup to stack scope so resources are freed deterministically even across early returns or thrown exceptions.
- Default to `std::make_unique<T>()` for single-owner heap objects—it has zero memory or runtime overhead compared to a raw pointer.
- Use `std::make_shared<T>()` only for genuinely shared ownership, and break cyclic references with `std::weak_ptr`.
- Functions that merely inspect or borrow an object should take `const T &` or `T *`, not smart pointers.

## Related Chapters

- [07. Pointers, Arrays & new/delete](/book/cpp/pointers-arrays-new-delete)
- [11. Inheritance & Polymorphism](/book/cpp/06-inheritance-polymorphism)
- [20. Rule of Zero/Five & Error Handling](/book/cpp/11-rule-of-five-exceptions)

## Practice

1. Create a factory function `std::unique_ptr<Shape> make_shape(bool circle)` returning polymorphic objects safely.
2. Demonstrate moving a `std::unique_ptr` into a `std::vector` using `std::move`.
3. Build two nodes pointing to each other with `shared_ptr` vs `weak_ptr` and observe the destructor logs!

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <memory>

std::unique_ptr<Shape> make_shape(bool circle) {
    if (circle) return std::make_unique<Circle>(5.0);
    return std::make_unique<Rect>(3.0, 4.0);
}
```

Returning `std::unique_ptr<Shape>` transfers sole ownership to the caller with zero risk of leaks.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <memory>
#include <utility>
#include <vector>

int main() {
    std::vector<std::unique_ptr<Node>> nodes;
    auto n = std::make_unique<Node>(42);
    nodes.push_back(std::move(n));  // transfers ownership; `n` is now nullptr
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If `Node::peer` is `std::shared_ptr<Node>`, `a->peer = b; b->peer = a;` leaves both strong reference counts at `1` when `a` and `b` leave scope, so `~Node()` never prints. Changing `Node::peer` to `std::weak_ptr<Node>` does not increment the strong count, so `~Node()` runs for both nodes at scope exit.

</details>
