---
title: "04. Scope, Hoisting & var/let/const"
order: 4
readTime: "3 min"
level: "Beginner"
---

# Scope, Hoisting & var/let/const

Why does logging a `var` variable before its declaration print `undefined` instead of crashing—and why does a classic `for (var i = 0; i < 3; i++)` loop with `setTimeout` print `3, 3, 3` instead of `0, 1, 2`?

## The Mental Model: Nested One-Way Windows

**Scope** defines where a variable is visible. Inner blocks can look outward to read variables from outer scopes, like one-way glass—but outer scopes cannot peek inside inner blocks. Modern JavaScript enforces this cleanly with **block scope** (`let` and `const`), whereas legacy `var` only respects **function scope**.

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Lexical Scope & Closure Chain",
  "caption": "Inner scopes look outward along the lexical chain (Block -> Function -> Global) to resolve variables; outer scopes cannot peek inward.",
  "items": [
    { "label": "Global Scope", "sub": "window / module", "tone": "default" },
    { "label": "Function Scope", "sub": "var, params, outer let", "tone": "accent" },
    { "label": "Block Scope { }", "sub": "let / const (TDZ)", "tone": "amber" }
  ]
}
```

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

## Key Takeaways

- `let` and `const` are **block-scoped** (`{}`), whereas `var` ignores blocks and leaks to the nearest function or global scope.
- `let` and `const` are hoisted into scope but remain uninitialized in the **Temporal Dead Zone (TDZ)** until their declaration line runs.
- `function` declarations hoist both their name and body; function expressions assigned to `const` or `let` obey the TDZ.
- Using `let` in `for` loops creates a fresh binding per iteration, eliminating the classic `var` async-callback trap.

## Related Chapters

- [JavaScript Basics](/book/javascript/01-basics)
- [Functions & Arrow Functions](/book/javascript/02-functions)
- [ES Modules & Modern Tooling](/book/javascript/08-modules-tooling)

## Practice

1. Predict what happens when logging a `let` variable inside a block that shadows an outer `let` variable of the same name before the inner `let` line.
2. Convert a buggy `for (var i = 0; ...)` event-listener or timer loop to `let` and verify it logs `0, 1, 2`.
3. Test calling a `function` declaration vs. a `const fn = () => {}` expression above its definition line to observe the difference.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

It throws a `ReferenceError`! Even though an outer `x` exists, the inner `let x` is hoisted to the top of its block and places `x` in the **Temporal Dead Zone (TDZ)** until the inner declaration runs:

```javascript
let x = "outer";
{
  // console.log(x); // ReferenceError: Cannot access 'x' before initialization
  let x = "inner";
  console.log(x); // "inner"
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Replacing `var` with `let` gives each iteration its own lexical binding captured by each timer callback:

```javascript
for (let i = 0; i < 3; i += 1) {
  setTimeout(() => console.log(i), 50);
}
// Logs: 0, 1, 2
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
console.log(declared()); // "ok" — function declarations hoist completely
function declared() {
  return "ok";
}

// console.log(expr()); // ReferenceError: Cannot access 'expr' before initialization
const expr = () => "ok";
```

`const expr` sits in the TDZ until execution reaches its line, whereas `function declared()` is initialized during the scope creation phase.

</details>
