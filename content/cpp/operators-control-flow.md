---
title: "02. Operators & Basic Control Flow"
order: 2
readTime: "5 min"
level: "Beginner"
---

# Operators & Basic Control Flow

Why can writing `if (a != 0 && 10 / a > 2)` save your program from crashing—while swapping the two sides (`10 / a > 2 && a != 0`) triggers an instant divide-by-zero crash?

## The Mental Model: Steering Execution with Short-Circuit Guards

Every program makes decisions and repeats work. In C++, operators don't just compute numbers—logical operators (`&&` and `||`) act as **short-circuit gatekeepers**, stopping evaluation the instant the final truth value is already known.

## Branching: `if / else`, `switch`, and Ternary `?:`

Use `if / else` for range checks and complex conditions, `switch` for clean multi-way integer or `enum` dispatch, and the ternary operator `cond ? a : b` for concise single-value choices:

```cpp
#include <iostream>

int main() {
    int score = 84;
    std::string grade = (score >= 90) ? "A" : "B or below";

    char tier = 'B';
    switch (tier) {
        case 'A':
            std::cout << "Excellent (" << grade << ")\n";
            break;  // without `break`, execution falls through to 'B'!
        case 'B':
        case 'C':
            std::cout << "Passing tier\n";
            break;
        default:
            std::cout << "Needs review\n";
            break;
    }
}
```

## Loops: `while`, `do-while`, and Classic `for`

| Loop | Condition Checked | Best For |
| :--- | :--- | :--- |
| `while (cond)` | Before each iteration | Reading input until sentinel or EOF |
| `do { ... } while (cond);` | After each iteration | Menus/prompts that must run at least once |
| `for (init; cond; step)` | Before each iteration | Fixed counts or step sizes |

```cpp
#include <iostream>

int main() {
    // Classic `for` with `continue` and `break`
    for (int i = 1; i <= 10; ++i) {
        if (i % 2 == 0) continue;  // skip even numbers
        if (i > 7) break;          // stop loop early
        std::cout << i << " ";     // prints: 1 3 5 7
    }
    std::cout << "\n";
}
```

## Short-Circuit Evaluation & Operator Precedence

With `A && B`, if `A` is `false`, `B` is **never evaluated**. With `A || B`, if `A` is `true`, `B` is skipped. Always put your null, bounds, or zero-divisor check on the **left** side:

```cpp
int divisor = 0;
if (divisor != 0 && (100 / divisor) > 5) {
    // Safe! Right side never runs when divisor == 0
}
```

## Watch Out: `=` vs `==` and Missing `break` in `switch`

1. Writing `if (x = 5)` assigns `5` to `x` instead of comparing! Always compile with `-Wall` so the compiler warns you—or put constants carefully and double-check `==`.
2. Forgetting `break;` inside a `switch` case causes silent **fall-through** into the next `case`. If fall-through is intentional, mark it with C++17 `[[fallthrough]];`.

## Key Takeaways

- Put null, bounds, or zero-divisor guards on the **left** of `&&` and `||` so short-circuit evaluation skips unsafe right-hand expressions.
- Always end `switch` cases with `break;` (or `[[fallthrough]];` when intentional) to prevent silent fall-through bugs.
- Choose `while` when iterations may be zero, `do-while` when the body must execute at least once, and `for` for bounded loops.
- Enable `-Wall -Wextra` so accidental `=` assignments inside `if (x = 5)` trigger compiler warnings immediately.

## Related Chapters

- [01. Getting Started with C++](/book/cpp/01-start)
- [05. Control Flow & Range-Based Loops](/book/cpp/03-control-flow)
- [06. Functions & Overloading](/book/cpp/04-functions-overloading)

## Practice

1. Write a `switch` statement mapping numbers `1..7` to weekday names, using `default` for invalid input.
2. Use a `do-while` loop to prompt a user until they enter a positive integer greater than `0`.
3. Predict what `int x = 0; bool ok = (x != 0) && (10 / x > 1);` evaluates to, then verify it in code.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```cpp
#include <iostream>

void print_weekday(int day) {
    switch (day) {
        case 1: std::cout << "Monday\n"; break;
        case 2: std::cout << "Tuesday\n"; break;
        case 3: std::cout << "Wednesday\n"; break;
        case 4: std::cout << "Thursday\n"; break;
        case 5: std::cout << "Friday\n"; break;
        case 6: std::cout << "Saturday\n"; break;
        case 7: std::cout << "Sunday\n"; break;
        default: std::cout << "Invalid day\n"; break;
    }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```cpp
#include <iostream>

int main() {
    int n = 0;
    do {
        std::cout << "Enter a positive integer (> 0): ";
        std::cin >> n;
    } while (n <= 0);
    std::cout << "Accepted: " << n << "\n";
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`ok` evaluates safely to `false` (and does **not** crash!). Because `x != 0` is `false`, `&&` short-circuits immediately and never evaluates `10 / x`.

</details>
