---
title: "23. JavaScript Design Patterns"
order: 23
readTime: "11 min"
level: "Advanced"
---

# JavaScript Design Patterns

How can 10 different UI widgets react instantly when a user logs out—without the authentication module ever importing or knowing about a single one of them?

## The Mental Model: Reusable Architectural Blueprints

Design patterns are battle-tested ways to organize code so features stay decoupled and easy to extend. In modern JavaScript—thanks to ES Modules, closures, and first-class functions—classic patterns become remarkably lightweight, often needing just a handful of clean lines instead of heavy boilerplate classes.

## 1. Module Pattern (Encapsulation)

Modern ES Modules *are* the Module pattern: private helper state stays unexported inside the file, exposing only a clean public API. When you need multiple isolated instances with private state, combine a factory closure or `#private` class fields:

```javascript
// counterModule.js — private state via closure
export function createCounter(initial = 0) {
  let count = initial; // unreachable from outside!
  return {
    increment: () => (count += 1),
    getValue: () => count,
  };
}
```

## 2. Observer / Pub-Sub Event Bus

In an **Observer (Pub-Sub)** pattern, publishers emit named events (`"auth:logout"`) to a central bus, and subscribers register listeners independently—zero tight coupling:

```javascript
export function createEventBus() {
  const listeners = new Map();

  return {
    on(event, handler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(handler);
      return () => listeners.get(event)?.delete(handler); // unsubscribe fn!
    },
    emit(event, payload) {
      for (const handler of listeners.get(event) ?? []) {
        handler(payload);
      }
    },
  };
}

const bus = createEventBus();
const stopListening = bus.on("book:added", (book) => console.log("Toast:", book.title));
bus.emit("book:added", { title: "Design Patterns" });
stopListening();
```

## 3. Factory & Strategy Patterns

- **Factory**: A function returning tailored objects based on input—hiding construction details.
- **Strategy**: Swapping interchangeable algorithms using a plain object lookup instead of sprawling `if / else if` chains:

```javascript
const discountStrategies = {
  none: (price) => price,
  student: (price) => price * 0.8,
  vip: (price) => price * 0.65,
};

function calculateTotal(price, tier = "none") {
  const applyDiscount = discountStrategies[tier] ?? discountStrategies.none;
  return applyDiscount(price);
}

console.log(calculateTotal(100, "vip")); // 65
```

## Watch Out: Memory Leaks in Pub-Sub Subscribers

If a UI component subscribes to an event bus on mount and never calls its unsubscribe function when removed, the bus keeps a strong reference to that dead component forever. Always return and invoke an `unsubscribe()` cleanup function!

## Practice

1. Extend `createEventBus()` with a `.once(event, handler)` method that automatically unsubscribes right after firing the first time.
2. Replace a 5-branch `switch` statement for shipping cost calculation (`"standard"`, `"express"`, `"overnight"`) with a **Strategy** object map.
3. Build a `createNotifier(type)` **Factory** returning email, SMS, or push notification objects sharing a uniform `.send(msg)` interface.
