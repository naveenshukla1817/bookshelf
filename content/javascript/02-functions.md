---
title: "02. Functions & Arrow Functions"
order: 2
readTime: "10 min"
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

## Practice

1. Write a closure `createRateLimiter(maxCalls)` that returns `true` for the first `maxCalls` invocations and `false` afterward.
2. Convert a 3-line `function` expression into a concise arrow function returning an object `{ id, title }`.
3. Write a higher-order function `repeat(n, action)` that invokes callback `action(i)` `n` times.
