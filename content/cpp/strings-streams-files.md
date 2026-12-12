---
title: "04. Strings, Streams & Files"
order: 4
readTime: "5 min"
level: "Beginner"
---

# Strings, Streams & Files

Why does reading a CSV line with `std::cin >>` break the moment a city name has a space—and how do `<sstream>`, `<fstream>`, and C++20 `std::format` turn messy text I/O into clean, type-safe pipelines?

## The Mental Model: Everything Is a Stream of Characters

C++ treats the console (`std::cin`/`std::cout`), disk files (`std::ifstream`/`std::ofstream`), and in-memory strings (`std::stringstream`) through the **same stream interface**. Once you master `<<`, `>>`, and `std::getline`, you already know how to talk to files and memory buffers!

## Essential `std::string` Methods

`std::string` owns heap memory automatically and grows as needed:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string path = "/books/cpp/chapter_04.md";
    std::size_t pos = path.rfind('/');  // search from the right
    if (pos != std::string::npos) {
        std::string filename = path.substr(pos + 1);  // "chapter_04.md"
        std::cout << "File: " << filename << " (" << filename.size() << " chars)\n";
    }
}
```

## Parsing Lines With `<sstream>` and Formatting Output

Combine `std::getline` with `std::istringstream` to split comma- or space-separated records cleanly:

```cpp
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string record = "Ada Lovelace,98.456";
    std::istringstream iss(record);
    std::string name, score_str;

    std::getline(iss, name, ',');
    std::getline(iss, score_str);
    double score = std::stod(score_str);

    std::cout << std::left << std::setw(15) << name
              << std::fixed << std::setprecision(1) << score << "\n";
}
```

In C++20/23 (`<format>`), you can replace verbose `<iomanip>` flags with Python-style formatting:

```cpp
#include <format>
#include <iostream>

int main() {
    std::cout << std::format("{:<15}{:.1f}\n", "Ada Lovelace", 98.456);
}
```

## Reading & Writing Files With `<fstream>`

Files close automatically when the stream leaves scope (RAII)—no manual `fclose` needed:

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    {
        std::ofstream out("notes.txt");
        if (!out) return 1;
        out << "C++ streams close automatically\n";
    }  // `out` flushes and closes here

    std::ifstream in("notes.txt");
    std::string line;
    while (std::getline(in, line)) {
        std::cout << line << "\n";
    }
}
```

## Watch Out: Mixing `>>` and `std::getline`

Using `std::cin >> age;` leaves the trailing `'\n'` inside the input buffer. Calling `std::getline(std::cin, name)` right after reads an **empty string**! Always clear the leftover newline with `std::cin >> std::ws` or `std::cin.ignore()` before `std::getline`.

## Key Takeaways

- Standard console streams (`std::cin`/`std::cout`), string streams (`std::istringstream`), and file streams (`std::ifstream`/`std::ofstream`) share the same `<<`, `>>`, and `std::getline` interface.
- File streams follow RAII and flush/close automatically when they go out of scope.
- Combine `std::getline(iss, field, ',')` with `std::istringstream` to parse delimited records safely.
- When mixing `std::cin >> x` with `std::getline`, clear the leftover newline using `std::cin >> std::ws` or `std::cin.ignore()`.

## Related Chapters

- [01. Getting Started with C++](/book/cpp/01-start)
- [23. Chrono, Random & Filesystem](/book/cpp/chrono-random-filesystem)
- [26. Capstone: Inventory System](/book/cpp/capstone-inventory-system)

## Practice

1. Read a file line-by-line with `std::ifstream` and count total lines and characters.
2. Parse `"item,qty,price"` strings using `std::istringstream` and `std::getline(iss, token, ',')`.
3. Format a 3-row receipt table using `std::setw` / `std::setprecision` (or `std::format` if your compiler supports C++20 `<format>`).

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ifstream in("notes.txt");
    std::string line;
    std::size_t lines = 0, chars = 0;
    while (std::getline(in, line)) {
        ++lines;
        chars += line.size();
    }
    std::cout << "Lines: " << lines << ", Chars: " << chars << "\n";
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string row = "Notebook,3,4.50";
    std::istringstream iss(row);
    std::string item, qty_s, price_s;
    if (std::getline(iss, item, ',') && std::getline(iss, qty_s, ',') && std::getline(iss, price_s)) {
        std::cout << item << " total: " << (std::stoi(qty_s) * std::stod(price_s)) << "\n";
    }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```cpp
#include <iomanip>
#include <iostream>

int main() {
    std::cout << std::left << std::setw(12) << "Item" << std::right << std::setw(8) << "Price\n";
    std::cout << std::fixed << std::setprecision(2)
              << std::left << std::setw(12) << "Pen" << std::right << std::setw(8) << 1.50 << "\n"
              << std::left << std::setw(12) << "Book" << std::right << std::setw(8) << 24.99 << "\n"
              << std::left << std::setw(12) << "Desk" << std::right << std::setw(8) << 199.00 << "\n";
}
```

</details>
