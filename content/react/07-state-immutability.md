---
title: "07. Updating Objects & Arrays Immutably"
order: 7
readTime: "8 min"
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

## Watch Out: Calling `.sort()` Directly on State Arrays

`items.sort()` mutates the array *in place* and returns the exact same reference. Calling `setItems(items.sort(...))` mutates existing state directly. Always copy first (`[...items].sort(...)`) or use modern `items.toSorted(...)`.

## Practice

1. Create a `user` state `{ firstName, lastName, address: { city } }` and write a handler that updates only `address.city` immutably.
2. Build a shopping cart array with `addItem`, `incrementQty(id)` (via `.map`), and `removeItem(id)` (via `.filter`).
3. Add a `"Sort A–Z"` button that sorts a list using `[...items].sort(...)` without mutating the original state array.
