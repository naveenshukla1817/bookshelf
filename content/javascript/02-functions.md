---
title: "05. Functions & Arrow Functions"
order: 5
readTime: "4 min"
level: "Beginner"
---

# Functions & Arrow Functions

How can an inner JavaScript function *still remember* a secret counter variable long after the outer function that created it has already finished and returned?

## The Mental Model: Functions Are First-Class Values With Memory

In JavaScript, functions are regular values—you can store them in variables, pass them into other functions as callbacks, and return them with their surrounding local variables still alive (**closures**!).

## Declarations, Expressions & Arrow Functions

```javascript
// 1. Function declaration (hoisted — callable anywhere in its scope)
function greet(name = "Reader") {
  return `Hello, ${name}!`;
}

// 2. Arrow function (concise syntax + lexical `this`)
const double = (n) => n * 2;

// 3. Returning an object literal from a one-line arrow requires parentheses!
const makeBook = (title, tag) => ({ title, tag });

console.log(greet(), double(7), makeBook("JS", "JS"));
```

## Default & Rest Parameters

```javascript
function sumAll(label, ...numbers) {
  const total = numbers.reduce((acc, n) => acc + n, 0);
  return `${label}: ${total}`;
}

console.log(sumAll("Score", 10, 20, 30));  // Score: 60
```

## Closures: Private State Without Classes

When an inner function references a variable from its outer function, JavaScript packs that variable into a backpack (**closure**) attached to the inner function.

```javascript
function createCounter(start = 0) {
  let count = start;  // private! unreachable from outside
  return {
    inc: () => ++count,
    get: () => count,
  };
}

const counter = createCounter(5);
console.log(counter.inc(), counter.inc(), counter.get());  // 6 7 7
```

## Watch Out: Implicit Arrow Return With `{ }`

Writing `const makeUser = (name) => { name };` returns **`undefined`**, NOT `{ name }`! JavaScript thinks `{` opens a function body. Always wrap returned object literals in `({ name })`.

## Key Takeaways

- Functions are first-class values in JavaScript—they can be stored in variables, passed as callbacks, and returned from other functions.
- A **closure** preserves access to outer lexical variables even after the outer function has returned, enabling lightweight private state.
- Use default parameters and rest parameters (`...args`) for clean, flexible function signatures.
- Wrap single-line arrow function object returns in parentheses (`x => ({ x })`) so `{` is not parsed as a function body.

## Related Chapters

- [Scope, Hoisting & var/let/const](/book/javascript/scope-hoisting-var-let-const)
- [Prototypes, Classes & this](/book/javascript/10-oop-prototypes-classes)
- [JavaScript Design Patterns](/book/javascript/design-patterns)

## Practice

1. Write a closure `createRateLimiter(maxCalls)` that returns `true` for the first `maxCalls` invocations and `false` afterward.
2. Convert a 3-line `function` expression into a concise arrow function returning an object `{ id, title }`.
3. Write a higher-order function `repeat(n, action)` that invokes callback `action(i)` `n` times.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
function createRateLimiter(maxCalls) {
  let calls = 0;
  return () => {
    if (calls >= maxCalls) return false;
    calls += 1;
    return true;
  };
}

const allow = createRateLimiter(2);
console.log(allow(), allow(), allow()); // true, true, false
```

The returned arrow function closes over `calls`, keeping the counter private to that limiter instance.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
// Before:
const makeBookOld = function (id, title) {
  return { id, title };
};

// After: parentheses wrap the returned object literal
const makeBook = (id, title) => ({ id, title });

console.log(makeBook(1, "Clean JS")); // { id: 1, title: "Clean JS" }
```

Without `({ ... })`, JavaScript treats `{ id, title }` as a block body with a label and returns `undefined`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
function repeat(n, action) {
  for (let i = 0; i < n; i += 1) {
    action(i);
  }
}

repeat(3, (i) => console.log(`Step ${i + 1}`));
```

`repeat` is a higher-order function because it accepts another function (`action`) as an argument.

</details>
