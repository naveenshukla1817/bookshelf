---
title: "01. Getting Started with C++"
order: 1
readTime: "3 min"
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

## Key Takeaways

- Compile with `-std=c++20 -Wall -Wextra` so the compiler catches type mismatches, unused variables, and subtle bugs before you run your binary.
- Prefer `"\n"` over `std::endl` for normal line breaks; `std::endl` forces an immediate buffer flush on every call, which degrades I/O performance in loops.
- Use `std::getline(std::cin, text)` when reading full lines with spaces, since `std::cin >>` stops at the first whitespace character.
- Avoid `using namespace std;` globally or in headers so standard library names like `count`, `move`, or `max` never collide with your own identifiers.

## Related Chapters

- [02. Operators & Basic Control Flow](/book/cpp/operators-control-flow)
- [03. Variables, Types & References](/book/cpp/02-variables-types)
- [04. Strings, Streams & Files](/book/cpp/strings-streams-files)

## Practice

1. Compile and run a C++20 program that reads your full name with `std::getline` and prints its `.size()`.
2. Read two integers with `std::cin >> a >> b` and print their sum, difference, and exact `double` quotient.
3. Explain why `"\n"` is usually preferred over `std::endl` inside loops.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <string>

int main() {
    std::string full_name;
    std::cout << "Full name: ";
    std::getline(std::cin, full_name);
    std::cout << "Length: " << full_name.size() << "\n";
}
```

Compile with `g++ -Wall -Wextra -std=c++20 main.cpp -o app` and run `./app`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Cast at least one operand to `double` before dividing; otherwise `a / b` performs truncating integer division.

```cpp
#include <iostream>

int main() {
    int a = 0, b = 0;
    std::cin >> a >> b;
    std::cout << "Sum: " << (a + b) << "\n"
              << "Diff: " << (a - b) << "\n"
              << "Quotient: " << (static_cast<double>(a) / b) << "\n";
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`std::endl` outputs a newline character **and** calls `flush()` on the output stream buffer. Flushing on every iteration forces repeated OS write syscalls, making tight loops dramatically slower than buffering lines with `"\n"` and letting the stream flush in batches.

</details>
