---
title: "08. Derived State & Lifting State Up"
order: 8
readTime: "8 min"
level: "Beginner"
---

# Derived State & Lifting State Up

Why does storing `filteredItems` in a second `useState` guarantee subtle out-of-sync bugs—and where should state live when two sibling components need to stay synchronized?

## The Mental Model: One Source of Truth

Every extra `useState` that merely mirrors or summarizes another state value is **redundant state** waiting to drift out of sync. If you already have `items` and `query`, you don't need `filteredItems` or `itemCount` in state—just **derive** them with plain JavaScript during render! And when two sibling components need the same state, **lift state up** to their closest common parent and pass the value and updater down as props.

## Computing Derived Values During Render

```jsx
function Inventory({ items }) {
  const [query, setQuery] = useState("");

  // Derived during render — zero extra useState or useEffect needed!
  const visibleItems = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );
  const totalValue = visibleItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>Showing {visibleItems.length} items (${totalValue})</p>
      <ul>
        {visibleItems.map((item) => <li key={item.id}>{item.name}</li>)}
      </ul>
    </div>
  );
}
```

## Lifting State Up Between Siblings

Suppose an `<Accordion>` renders two `<Panel>` components, and opening one should automatically close the other. Individual `isOpen` state inside each `<Panel>` cannot coordinate—so lift `activeId` up to `<Accordion>`.

```jsx
function Panel({ title, isOpen, onOpen, children }) {
  return (
    <section>
      <button onClick={onOpen}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}

export default function Accordion() {
  const [activeId, setActiveId] = useState("faq-1");

  return (
    <>
      <Panel title="Shipping" isOpen={activeId === "faq-1"} onOpen={() => setActiveId("faq-1")}>
        Ships in 2 business days.
      </Panel>
      <Panel title="Returns" isOpen={activeId === "faq-2"} onOpen={() => setActiveId("faq-2")}>
        Free 30-day returns.
      </Panel>
    </>
  );
}
```

| Smell | Fix |
| :--- | :--- |
| `const [fullName, setFullName] = useState(first + " " + last)` | Compute `const fullName = `${first} ${last}`` during render |
| Duplicated state in two sibling components | Lift state to closest shared parent |
| Storing selected object `{ id, name }` when `items` array already exists | Store only `selectedId`, then derive `items.find(i => i.id === selectedId)` |

## Watch Out: Copying Props into `useState`

Writing `const [price, setPrice] = useState(props.price)` freezes `price` at the initial mount value—later updates to `props.price` from the parent are silently ignored! Either use `props.price` directly, or let the parent control the value.

## Practice

1. Refactor a component that stores `items`, `completedCount`, and `remainingCount` in three `useState` calls down to a single `items` state.
2. Lift `celsius` state into a parent `<TemperatureConverter>` so two sibling `<TempInput>` components stay synchronized in Celsius and Fahrenheit.
3. Replace a `selectedUser` object state with `selectedUserId` and derive the active user with `.find()`.
