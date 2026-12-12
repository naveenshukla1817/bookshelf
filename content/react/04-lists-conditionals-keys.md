---
title: "04. Lists, Keys & Conditional Rendering"
order: 4
readTime: "4 min"
level: "Beginner"
---

# Lists, Keys & Conditional Rendering

Why does `{items.length && <List />}` print a mysterious `0` on screen—and why does using an array index as a `key` scramble input values when you reorder or delete items?

## The Mental Model: Keys Are Identity Tags, Not Array Positions

When React reconciles a list, it matches each element from the previous render to the next render using its `key`. If you use the array index (`key={index}`), deleting item `0` shifts every remaining item down by one index—so React thinks item `1` *became* item `0` and keeps its old DOM state (like typed text or checkbox state) attached to the wrong data! Always give each item a **stable, unique ID** from your data.

## Rendering Lists with `.map()` and Stable Keys

Use `.map()` to turn data arrays into JSX arrays, placing `key` on the **outermost** element returned inside `.map()`.

```jsx
function TaskList({ tasks, onToggle }) {
  if (tasks.length === 0) {
    return <p>No tasks remaining.</p>;
  }

  return (
    <ul>
      {tasks.map((task) => (
        // Stable database/UUID key — never index for dynamic lists
        <li key={task.id}>
          <label>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => onToggle(task.id)}
            />
            {task.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

## Conditional Rendering: Ternary vs. `&&`

React renders numbers like `0` literally, while skipping `false`, `null`, `undefined`, and `""`. That creates the classic **`&&` zero bug**.

```jsx
// BUG: when count is 0, JS short-circuits to 0, and React renders "0"!
{unreadCount && <Badge count={unreadCount} />}

// FIX 1: Explicit boolean check
{unreadCount > 0 && <Badge count={unreadCount} />}

// FIX 2: Ternary with null (safest for any condition)
{unreadCount > 0 ? <Badge count={unreadCount} /> : null}
```

| Pattern | Renders when `count = 0` | Verdict |
| :--- | :--- | :--- |
| `{count && <Badge />}` | `"0"` on screen | Buggy |
| `{Boolean(count) && <Badge />}` | Nothing | Safe |
| `{count > 0 ? <Badge /> : null}` | Nothing | Safest & clearest |

## Watch Out: Generating Keys with `Math.random()`

Never pass `key={Math.random()}` or `key={crypto.randomUUID()}` inline during render. A brand-new key on every render forces React to destroy and recreate every DOM node from scratch, wiping out focus, scroll position, and CSS transitions.

## Key Takeaways

- Keys give React a stable identity per list item across renders; never use array index or `Math.random()` for dynamic lists.
- Place `key` on the outermost JSX element returned inside `.map()`, not on inner child tags.
- Avoid `{count && <Comp />}` when `count` can be `0`—use `{count > 0 ? <Comp /> : null}` or an explicit boolean check.

## Related Chapters

- [JSX & Component Fundamentals](/book/react/02-jsx-components)
- [Updating Objects & Arrays Immutably](/book/react/07-state-immutability)
- [Arrays & Objects in JavaScript](/book/javascript/03-arrays-objects)

## Practice

1. Render an array of `{ id, name, price }` products with `.map()`, showing `"Out of stock"` via a ternary when `stock === 0`.
2. Fix a buggy `{notifications.length && <Bell />}` expression so zero notifications renders nothing instead of `0`.
3. Build a list with an `<input>` inside each row, switch `key` from `index` to `item.id`, and observe how deleting the first row preserves the right inputs.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Attach `key={product.id}` to the outermost `<li>` and use a ternary inside it for the stock status:

```jsx
function ProductList({ products }) {
  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          {product.name} — {product.stock === 0 ? "Out of stock" : `$${product.price}`}
        </li>
      ))}
    </ul>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

In JavaScript, `0 && <Bell />` evaluates to `0`, which React renders as text. Make the left side a boolean or use a ternary:

```jsx
{notifications.length > 0 ? <Bell count={notifications.length} /> : null}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

With `key={index}`, removing index `0` causes old index `1` to inherit index `0`'s uncontrolled `<input>` DOM state. Switching to `key={item.id}` tells React to unmount the deleted item's `<li>` and keep each remaining `<input>` paired with its true `item.id`.

</details>
