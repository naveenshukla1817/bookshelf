---
title: "01. Getting Started with C++"
order: 1
readTime: "8 min"
level: "Beginner"
---

# Getting Started with C++

How does C++ power high-frequency trading engines, Unreal Engine games, and Chrome's V8 engine—giving you both Python-like readability (`std::string`, `std::vector`) and C-level zero-overhead speed?

## The Mental Model: C's Speed + Type-Safe Abstractions

C++ builds directly on C's compiled model (`g++` or `clang++`) while replacing error-prone raw `char*` strings and manual `malloc` arrays with safe, zero-cost standard library types like `std::string` and `std::vector`.

```cpp
#include <iostream>
#include <string>

int main() {
    std::string name = "CodeShelf";
    int chapter = 1;

    std::cout << "Welcome to " << name << " (Ch. " << chapter << ")\n";
    return 0;
}
```

## Compiling Modern C++ (C++20)

```bash
g++ -Wall -Wextra -std=c++20 main.cpp -o app
./app
```

- Always pass `-std=c++17` or `-std=c++20` and `-Wall -Wextra` so warnings catch bugs early.
- Notice `\n` instead of `std::endl`: `std::endl` flushes the output buffer on every single line (slow in loops!), whereas `\n` prints fast.

## Reading Full Lines With `std::getline`

```cpp
#include <iostream>
#include <string>

int main() {
    std::string full_name;
    std::cout << "Full name: ";
    std::getline(std::cin, full_name);  // reads spaces too, unlike `std::cin >>`
    std::cout << "Hello, " << full_name << "!\n";
}
```

## Watch Out: `using namespace std;` in Header Files

Avoid `using namespace std;` globally (and NEVER put it inside `.h` headers!). It dumps hundreds of names (`count`, `distance`, `move`, `max`) into global scope and causes sneaky name collisions. Writing `std::` is clean and unambiguous.

## Practice

1. Compile and run a C++20 program that reads your full name with `std::getline` and prints its `.size()`.
2. Read two integers with `std::cin >> a >> b` and print their sum, difference, and exact `double` quotient.
3. Explain why `"\n"` is usually preferred over `std::endl` inside loops.
