---
title: "04. Scope, Hoisting & var/let/const"
order: 4
readTime: "10 min"
level: "Beginner"
---

# Scope, Hoisting & var/let/const

Why does logging a `var` variable before its declaration print `undefined` instead of crashing—and why does a classic `for (var i = 0; i < 3; i++)` loop with `setTimeout` print `3, 3, 3` instead of `0, 1, 2`?

## The Mental Model: Nested One-Way Windows

**Scope** defines where a variable is visible. Inner blocks can look outward to read variables from outer scopes, like one-way glass—but outer scopes cannot peek inside inner blocks. Modern JavaScript enforces this cleanly with **block scope** (`let` and `const`), whereas legacy `var` only respects **function scope**.

## Block Scope vs. Function Scope

Anything inside `{ ... }`—an `if` block, `for` loop, or standalone braces—creates a **block scope** for `let` and `const`. In contrast, `var` ignores `{ ... }` blocks and leaks out to the nearest enclosing function (or global scope!).

| Feature | `var` | `let` | `const` |
| :--- | :---: | :---: | :---: |
| Scope | Function / Global | **Block `{}`** | **Block `{}`** |
| Reassignable | Yes | Yes | **No** (binding is locked) |
| Redeclarable in same scope | Yes (dangerous!) | No | No |
| Before declaration | `undefined` | `ReferenceError` (TDZ) | `ReferenceError` (TDZ) |

```javascript
if (true) {
  var leaked = "I escape the if block!";
  let contained = "I stay inside.";
}

console.log(leaked);    // "I escape the if block!"
// console.log(contained); // ReferenceError: contained is not defined
```

## Hoisting & The Temporal Dead Zone (TDZ)

Before executing code, the JS engine scans each scope and registers declarations in memory—a phase often called **hoisting**:

- **`function` declarations** are hoisted with their body, so you can call them above where they appear.
- **`var`** is hoisted and initialized immediately to `undefined`.
- **`let` and `const`** are also hoisted into the scope, *but* remain uninitialized until execution reaches their line. That gap between entering the scope and the declaration line is the **Temporal Dead Zone (TDZ)**—touching them there throws a `ReferenceError`, catching bugs early.

```javascript
greet(); // Works! Function declarations hoist completely.
function greet() {
  console.log("Hello!");
}

// console.log(score); // ReferenceError: Cannot access 'score' before initialization (TDZ)
const score = 100;
```

## Watch Out: The Classic `for (var i ...)` Loop-Closure Trap

Because `var` creates only **one shared variable** for the whole function, every callback scheduled inside the loop reads the final value of `i` after the loop finishes:

```javascript
// BUG with var: prints 3, 3, 3
for (var i = 0; i < 3; i += 1) {
  setTimeout(() => console.log("var:", i), 50);
}

// FIX with let: each iteration gets its own fresh block binding -> prints 0, 1, 2
for (let j = 0; j < 3; j += 1) {
  setTimeout(() => console.log("let:", j), 50);
}
```

## Practice

1. Predict what happens when logging a `let` variable inside a block that shadows an outer `let` variable of the same name before the inner `let` line.
2. Convert a buggy `for (var i = 0; ...)` event-listener or timer loop to `let` and verify it logs `0, 1, 2`.
3. Test calling a `function` declaration vs. a `const fn = () => {}` expression above its definition line to observe the difference.
