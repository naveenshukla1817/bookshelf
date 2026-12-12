---
title: "26. Capstone: Inventory System"
order: 26
readTime: "5 min"
level: "Advanced"
---

# Capstone: Inventory System

How do classes, `std::unordered_map`, `<fstream>`, error handling, and `CMakeLists.txt` snap together into a clean, leak-free multi-file C++ application?

## The Mental Model: Putting Modern C++ Together (Rule of Zero + RAII)

Real C++ projects rarely need raw `new`, `delete`, or monolithic 500-line `main.cpp` files. You model domain entities as value types (`struct Item`), store them inside STL containers (`std::unordered_map`), persist state via RAII streams (`<fstream>`), and wire everything together with CMake.

## Project Structure & `CMakeLists.txt`

```text
inventory_app/
├── CMakeLists.txt
├── include/inventory.h
└── src/
    ├── inventory.cpp
    └── main.cpp
```

```cmake
cmake_minimum_required(VERSION 3.16)
project(InventorySystem LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(inventory_app src/main.cpp src/inventory.cpp)
target_include_directories(inventory_app PRIVATE include)
target_compile_options(inventory_app PRIVATE -Wall -Wextra)
```

## Header & Implementation (`include/inventory.h`, `src/inventory.cpp`)

```cpp
// include/inventory.h
#pragma once
#include <optional>
#include <string>
#include <unordered_map>

struct Item {
    std::string sku;
    std::string name;
    int quantity = 0;
    double price = 0.0;
};

class Inventory {
    std::unordered_map<std::string, Item> items_;
public:
    void upsert(Item item);
    bool adjust_stock(const std::string &sku, int delta);
    std::optional<Item> find(const std::string &sku) const;
    void save_csv(const std::string &path) const;
    void load_csv(const std::string &path);
};
```

```cpp
// src/inventory.cpp
#include "inventory.h"
#include <fstream>
#include <sstream>
#include <stdexcept>

void Inventory::upsert(Item item) {
    if (item.quantity < 0 || item.price < 0.0)
        throw std::invalid_argument("Negative quantity or price");
    items_[item.sku] = std::move(item);
}

bool Inventory::adjust_stock(const std::string &sku, int delta) {
    auto it = items_.find(sku);
    if (it == items_.end() || it->second.quantity + delta < 0) return false;
    it->second.quantity += delta;
    return true;
}

std::optional<Item> Inventory::find(const std::string &sku) const {
    if (auto it = items_.find(sku); it != items_.end()) return it->second;
    return std::nullopt;
}

void Inventory::save_csv(const std::string &path) const {
    std::ofstream out(path);
    if (!out) throw std::runtime_error("Cannot open file for writing");
    for (const auto &[sku, it] : items_) {
        out << sku << "," << it.name << "," << it.quantity << "," << it.price << "\n";
    }
}

void Inventory::load_csv(const std::string &path) {
    std::ifstream in(path);
    if (!in) throw std::runtime_error("Cannot open file for reading");
    std::string line;
    while (std::getline(in, line)) {
        std::istringstream iss(line);
        std::string sku, name, qty_s, price_s;
        if (std::getline(iss, sku, ',') && std::getline(iss, name, ',') &&
            std::getline(iss, qty_s, ',') && std::getline(iss, price_s)) {
            upsert({sku, name, std::stoi(qty_s), std::stod(price_s)});
        }
    }
}
```

## Watch Out: Mixing Business Logic With Console I/O

Keep `std::cin` / `std::cout` inside `main.cpp` and have `Inventory` return `bool`, `std::optional`, or throw exceptions. That way you can plug `Inventory` directly into a GoogleTest suite or GUI without rewriting a single method!

## Key Takeaways

- Separate domain logic (`Inventory` class) from console I/O (`main.cpp`) so core methods can be unit-tested and reused directly.
- Compose domain classes using standard STL containers (`std::unordered_map`) and RAII file streams (`std::ifstream` / `std::ofstream`) so cleanup is automatic.
- Return `std::optional<T>` for lookups that may miss and throw typed exceptions for invariant violations like negative stock or unreadable files.
- Manage multi-file headers and sources cleanly with `CMakeLists.txt`, `#pragma once`, and warning flags (`-Wall -Wextra`).

## Related Chapters

- [08. Namespaces, Headers & Multi-File Projects](/book/cpp/namespaces-headers-cmake)
- [04. Strings, Streams & Files](/book/cpp/strings-streams-files)
- [24. Testing & Debugging C++](/book/cpp/testing-debugging)

## Practice

1. Write `src/main.cpp` to add 3 items, adjust stock, call `save_csv("stock.csv")`, reload into a fresh `Inventory`, and print total inventory value.
2. Build and run the project with `-fsanitize=address,undefined` enabled in CMake to verify zero leaks or UB.
3. Add a `low_stock(int threshold) const` method returning `std::vector<Item>` using `std::ranges` or `<algorithm>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
// src/main.cpp
#include "inventory.h"
#include <iostream>

int main() {
    Inventory inv;
    inv.upsert({"SKU-1", "Keyboard", 10, 49.50});
    inv.upsert({"SKU-2", "Mouse", 25, 19.99});
    inv.upsert({"SKU-3", "Monitor", 4, 249.00});
    inv.adjust_stock("SKU-1", -2);
    inv.save_csv("stock.csv");

    Inventory reloaded;
    reloaded.load_csv("stock.csv");
    for (const auto *sku : {"SKU-1", "SKU-2", "SKU-3"}) {
        if (auto item = reloaded.find(sku)) {
            std::cout << item->name << ": $" << (item->quantity * item->price) << "\n";
        }
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Update `CMakeLists.txt` with sanitizer flags (on GCC/Clang):

```cmake
target_compile_options(inventory_app PRIVATE -Wall -Wextra -g -O1 -fsanitize=address,undefined)
target_link_options(inventory_app PRIVATE -fsanitize=address,undefined)
```

Then configure and run:

```bash
cmake -B build && cmake --build build && ./build/inventory_app
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <algorithm>
#include <vector>

std::vector<Item> Inventory::low_stock(int threshold) const {
    std::vector<Item> out;
    for (const auto &[sku, item] : items_) {
        if (item.quantity <= threshold) out.push_back(item);
    }
    std::ranges::sort(out, {}, &Item::quantity);
    return out;
}
```

</details>
