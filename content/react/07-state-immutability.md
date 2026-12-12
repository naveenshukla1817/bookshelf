---
title: "07. Updating Objects & Arrays Immutably"
order: 7
readTime: "5 min"
level: "Beginner"
---

# Updating Objects & Arrays Immutably

Why does `items.push(newItem); setItems(items);` leave your React UI completely frozen with zero re-render?

## The Mental Model: Reference Equality Checks (`Object.is`)

React compares your previous state and next state using **`Object.is(prev, next)`**—a fast memory-address check, not a deep field-by-field scan. When you mutate an object (`user.name = "Ada"`) or array (`items.push(x)`) in place and pass the *same* reference back to `setState`, `Object.is(items, items)` is `true`, so React assumes nothing changed and skips re-rendering! Always create a **new copy** with the updated values.

## Updating Objects & Nested Fields with Spread (`...`)

Use object spread (`{ ...obj, key: newValue }`) to copy existing properties and overwrite only what changed. For nested objects, spread each level along the path you are updating.

```jsx
const [profile, setProfile] = useState({
  name: "Maya",
  settings: { theme: "dark", alerts: true },
});

function toggleAlerts() {
  setProfile((prev) => ({
    ...prev,
    settings: {
      ...prev.settings,
      alerts: !prev.settings.alerts,
    },
  }));
}
```

## Immutable Array Operations: Add, Remove, Update

Replace mutating array methods (`push`, `pop`, `splice`, `sort`, `reverse`) with non-mutating alternatives that return a brand-new array.

| Operation | Avoid (Mutates!) | Use Instead (Immutable) |
| :--- | :--- | :--- |
| Add item | `arr.push(x)` | `[...arr, x]` |
| Remove item | `arr.splice(i, 1)` | `arr.filter((item) => item.id !== id)` |
| Update item | `arr[i].done = true` | `arr.map((item) => item.id === id ? { ...item, done: true } : item)` |
| Sort items | `arr.sort(cmp)` | `[...arr].sort(cmp)` or `arr.toSorted(cmp)` |

```jsx
function TodoBoard() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn spread", done: false },
  ]);

  const addTodo = (text) =>
    setTodos((prev) => [...prev, { id: Date.now(), text, done: false }]);

  const toggleTodo = (id) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const removeTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  return <button onClick={() => addTodo("Practice")}>{todos.length} todos</button>;
}
```

```diagram
{
  "type": "memory",
  "title": "Immutable Reference vs Mutated Reference",
  "caption": "React checks Object.is(prev, next). Mutating in place keeps the same address so React skips rendering; creating a shallow copy produces a new address and triggers a diff.",
  "regions": [
    {
      "name": "State References",
      "cells": [
        { "id": "mut", "addr": "same ref", "label": "items.push()", "value": "0xA1 -> 0xA1", "tone": "rose" },
        { "id": "imm", "addr": "new copy", "label": "[...items, x]", "value": "0xA1 -> 0xB4", "tone": "emerald" }
      ]
    },
    {
      "name": "Object.is() Check",
      "cells": [
        { "id": "skip", "addr": "Object.is = true", "label": "No diff", "value": "Skip render", "tone": "rose" },
        { "id": "rerender", "addr": "Object.is = false", "label": "Diff & patch", "value": "Re-renders!", "tone": "emerald" }
      ]
    }
  ],
  "pointers": [
    { "from": "mut", "to": "skip", "label": "same addr" },
    { "from": "imm", "to": "rerender", "label": "new addr" }
  ]
}
```

## Watch Out: Calling `.sort()` Directly on State Arrays

`items.sort()` mutates the array *in place* and returns the exact same reference. Calling `setItems(items.sort(...))` mutates existing state directly. Always copy first (`[...items].sort(...)`) or use modern `items.toSorted(...)`.

## Key Takeaways

- React detects state changes with `Object.is(prev, next)` reference equality, not deep property scanning.
- Update objects and nested fields with spread syntax (`{ ...prev, nested: { ...prev.nested, key: val } }`) to create fresh references.
- Use immutable array patterns (`[...arr, x]`, `.filter()`, `.map()`, `[...arr].sort()`) instead of in-place mutators like `push`, `splice`, or `sort`.

## Related Chapters

- [State Fundamentals & Snapshots](/book/react/06-usestate-snapshots)
- [Lists, Keys & Conditional Rendering](/book/react/04-lists-conditionals-keys)
- [Arrays & Objects in JavaScript](/book/javascript/03-arrays-objects)

## Practice

1. Create a `user` state `{ firstName, lastName, address: { city } }` and write a handler that updates only `address.city` immutably.
2. Build a shopping cart array with `addItem`, `incrementQty(id)` (via `.map`), and `removeItem(id)` (via `.filter`).
3. Add a `"Sort A–Z"` button that sorts a list using `[...items].sort(...)` without mutating the original state array.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Spread both the top-level `user` object and the nested `address` object so `firstName`, `lastName`, and other address keys stay intact:

```jsx
const [user, setUser] = useState({
  firstName: "Ada",
  lastName: "Lovelace",
  address: { city: "London" },
});

function updateCity(nextCity) {
  setUser((prev) => ({
    ...prev,
    address: { ...prev.address, city: nextCity },
  }));
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Each cart action returns a brand-new array and copies any updated item object with `{ ...item }`:

```jsx
const addItem = (item) =>
  setCart((prev) => [...prev, { ...item, qty: 1 }]);

const incrementQty = (id) =>
  setCart((prev) =>
    prev.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
  );

const removeItem = (id) =>
  setCart((prev) => prev.filter((item) => item.id !== id));
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Clone the array with spread `[...items]` (or `items.toSorted()`) before sorting so the original state array is untouched:

```jsx
<button
  onClick={() =>
    setItems((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name)))
  }
>
  Sort A–Z
</button>
```

</details>
