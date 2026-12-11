---
title: "21. Prototypes, Classes & this"
order: 21
readTime: "11 min"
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

## Watch Out: Calling `super()` Late or Arrow Methods on Objects

1. Inside a subclass `constructor`, you **must call `super(...)` before touching `this`**, or JavaScript throws `ReferenceError`.
2. Never define an object's main method as `const obj = { name: "JS", show: () => console.log(this.name) }`—its `this` comes from the surrounding module/window, not `obj`!

## Practice

1. Create a `Timer` class with a private `#seconds` field, `start()` method using an arrow callback inside `setInterval`, and a `seconds` getter.
2. Demonstrate `fn.call(obj, arg)` and `fn.bind(obj)` to reuse a formatting function across two different plain objects.
3. Inspect `Object.getPrototypeOf(new SavingsWallet("Asha", 100, 0.05))` in DevTools.
