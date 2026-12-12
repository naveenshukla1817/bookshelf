---
title: "21. Prototypes, Classes & this"
order: 21
readTime: "5 min"
level: "Advanced"
---

# Prototypes, Classes & this

Why does `setTimeout(user.sayHi, 100)` suddenly print `undefined` instead of the user's name—and what is JavaScript's `class` keyword actually doing underneath?

## The Mental Model: `this` Is Decided at Call Time, Not Write Time

In Java / C++, `this` always points to the object owning the method. In JavaScript, a regular function's `this` depends on **who sits to the left of the dot when the function is called**! Detach `user.sayHi` into a callback, and the dot disappears—so `this` becomes `undefined` (in strict mode).

```javascript
const reader = {
  name: "Asha",
  sayHi() {
    console.log(`Hi, ${this.name}`);
  },
};

setTimeout(reader.sayHi, 100);               // "Hi, undefined" (lost `this`!)
setTimeout(() => reader.sayHi(), 100);       // "Hi, Asha" (dot preserved!)
setTimeout(reader.sayHi.bind(reader), 100);  // "Hi, Asha" (explicitly bound!)
```

Arrow functions have **no `this` of their own**—they inherit `this` from the enclosing scope (ideal inside callbacks, dangerous as top-level object methods!).

## Modern Classes With Private `#Fields`

```javascript
class Wallet {
  #balance = 0;  // truly private — SyntaxError if accessed outside!

  constructor(owner, initial = 0) {
    this.owner = owner;
    this.#balance = initial;
  }

  deposit(amount) {
    if (amount <= 0) throw new RangeError("Amount must be positive");
    this.#balance += amount;
  }

  get balance() {
    return this.#balance;
  }
}

class SavingsWallet extends Wallet {
  constructor(owner, initial, rate) {
    super(owner, initial);
    this.rate = rate;
  }
}
```

## Under the Hood: The Prototype Chain

Methods on `class Wallet` live on **one shared object**, `Wallet.prototype`. Every instance delegates method lookups upward along its prototype chain (`Object.getPrototypeOf(w)`), saving huge amounts of memory.

```diagram
{
  "type": "graph",
  "title": "Prototype Chain Lookup Graph",
  "caption": "When calling savings.deposit(50), JavaScript walks upward along [[Prototype]] links until it finds the method or reaches null.",
  "nodes": [
    { "id": "inst", "label": "savings", "x": 200, "y": 36, "tone": "emerald" },
    { "id": "subp", "label": "Savings.prototype", "x": 200, "y": 116, "tone": "accent" },
    { "id": "basep", "label": "Wallet.prototype", "x": 200, "y": 196, "tone": "amber" },
    { "id": "objp", "label": "Object.prototype", "x": 200, "y": 276, "tone": "default" },
    { "id": "nullp", "label": "null", "x": 200, "y": 356, "tone": "rose" }
  ],
  "edges": [
    { "from": "inst", "to": "subp", "directed": true, "label": "proto", "tone": "accent" },
    { "from": "subp", "to": "basep", "directed": true, "label": "proto", "tone": "amber" },
    { "from": "basep", "to": "objp", "directed": true, "label": "proto", "tone": "default" },
    { "from": "objp", "to": "nullp", "directed": true, "label": "end", "tone": "default" }
  ],
  "badges": [
    { "label": "own: owner, rate", "x": 405, "y": 36, "tone": "emerald" },
    { "label": "subclass methods", "x": 405, "y": 116, "tone": "accent" },
    { "label": "deposit(), balance", "x": 405, "y": 196, "tone": "amber" },
    { "label": "toString(), hasOwn", "x": 405, "y": 276, "tone": "default" }
  ]
}
```

## Watch Out: Calling `super()` Late or Arrow Methods on Objects

1. Inside a subclass `constructor`, you **must call `super(...)` before touching `this`**, or JavaScript throws `ReferenceError`.
2. Never define an object's main method as `const obj = { name: "JS", show: () => console.log(this.name) }`—its `this` comes from the surrounding module/window, not `obj`!

## Key Takeaways

- A regular function's `this` is determined at **call time** by what sits left of the dot; arrow functions have no own `this` and inherit it lexically.
- Use `.bind(obj)` or an arrow wrapper `() => obj.method()` when passing object methods as callbacks.
- Class `#private` fields enforce true runtime encapsulation, and subclasses must call `super(...)` before reading or writing `this`.
- Class methods live once on `ClassName.prototype` and are shared across all instances via the prototype chain.

## Related Chapters

- [Functions & Arrow Functions](/book/javascript/02-functions)
- [Scope, Hoisting & var/let/const](/book/javascript/scope-hoisting-var-let-const)
- [JavaScript Design Patterns](/book/javascript/design-patterns)

## Practice

1. Create a `Timer` class with a private `#seconds` field, `start()` method using an arrow callback inside `setInterval`, and a `seconds` getter.
2. Demonstrate `fn.call(obj, arg)` and `fn.bind(obj)` to reuse a formatting function across two different plain objects.
3. Inspect `Object.getPrototypeOf(new SavingsWallet("Asha", 100, 0.05))` in DevTools.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
class Timer {
  #seconds = 0;

  start() {
    setInterval(() => {
      this.#seconds += 1;
    }, 1000);
  }

  get seconds() {
    return this.#seconds;
  }
}
```

Using an arrow function inside `setInterval` preserves the `Timer` instance as `this`, allowing access to `this.#seconds`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
function formatBadge(prefix) {
  return `${prefix}: ${this.name}`;
}

const alice = { name: "Alice" };
const bob = { name: "Bob" };

console.log(formatBadge.call(alice, "Reader")); // "Reader: Alice"
const formatBob = formatBadge.bind(bob);
console.log(formatBob("Mentor"));               // "Mentor: Bob"
```

`.call()` invokes the function immediately with an explicit `this`, while `.bind()` returns a new function permanently bound to `bob`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const sw = new SavingsWallet("Asha", 100, 0.05);
const proto1 = Object.getPrototypeOf(sw);        // SavingsWallet.prototype
const proto2 = Object.getPrototypeOf(proto1);    // Wallet.prototype

console.log(proto1 === SavingsWallet.prototype); // true
console.log(proto2 === Wallet.prototype);        // true
```

Walking `Object.getPrototypeOf(...)` twice moves from the instance to `SavingsWallet.prototype` and then to `Wallet.prototype`.

</details>
