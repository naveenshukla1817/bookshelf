---
title: "04. Strings, Streams & Files"
order: 4
readTime: "10 min"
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

## Practice

1. Read a file line-by-line with `std::ifstream` and count total lines and characters.
2. Parse `"item,qty,price"` strings using `std::istringstream` and `std::getline(iss, token, ',')`.
3. Format a 3-row receipt table using `std::setw` / `std::setprecision` (or `std::format` if your compiler supports C++20 `<format>`).
