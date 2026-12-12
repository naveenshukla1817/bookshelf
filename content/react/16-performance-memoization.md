---
title: "16. Performance: memo, useMemo & useCallback"
order: 16
readTime: "5 min"
level: "Advanced"
---

# Performance: memo, useMemo & useCallback

Why can wrapping every component in `React.memo` and every function in `useCallback` actually make your React app *slower* instead of faster?

## The Mental Model: Measure First, Optimize Referential Equality

React is fast by default—re-rendering a few dozen lightweight components takes less than a millisecond. Every memoization tool (`memo`, `useMemo`, `useCallback`) adds **memory overhead** and **dependency comparison cost** on every render. Only reach for them after measuring with the **React DevTools Profiler** (flamegraph + "Why did this render?") and finding a genuine bottleneck—such as filtering 10,000 rows or passing props to a heavy chart component.

## `React.memo`, `useMemo`, and `useCallback` Together

When a parent re-renders, all of its children re-render by default. `React.memo` skips re-rendering a child *only* if all of its props are shallowly equal (`Object.is`). Because inline `{}` objects and `() => {}` functions get **new memory references** on every render, `React.memo` fails unless those props are stabilized with `useMemo` and `useCallback`.

```jsx
import { memo, useCallback, useMemo, useState } from "react";

// Heavy child only skips re-render when `items` & `onSelect` stay identical
const HeavyTable = memo(function HeavyTable({ items, onSelect }) {
  return items.map((item) => (
    <div key={item.id} onClick={() => onSelect(item.id)}>{item.label}</div>
  ));
});

export default function AnalyticsPage({ rawRows }) {
  const [filter, setFilter] = useState("");
  const [dark, setDark] = useState(false);

  // Toggling `dark` won't re-filter 10,000 rows:
  const filteredRows = useMemo(
    () => rawRows.filter((r) => r.label.includes(filter)),
    [rawRows, filter]
  );

  // Function identity stays stable across `dark` toggles:
  const handleSelect = useCallback((id) => {
    console.log("Selected:", id);
  }, []);

  return (
    <div className={dark ? "dark" : ""}>
      <button onClick={() => setDark((d) => !d)}>Toggle Theme</button>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} />
      <HeavyTable items={filteredRows} onSelect={handleSelect} />
    </div>
  );
}
```

## Code-Splitting with `React.lazy` & `<Suspense>`

Don't ship a 400KB PDF viewer or admin chart in the initial JavaScript bundle if most users never open it. Split routes or heavy modals with `React.lazy`.

```jsx
import { lazy, Suspense, useState } from "react";

const ChartModal = lazy(() => import("./ChartModal.jsx"));

function Dashboard() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open Analytics</button>
      {open && (
        <Suspense fallback={<p>Loading chart...</p>}>
          <ChartModal />
        </Suspense>
      )}
    </>
  );
}
```

| Tool | Caches | When It Helps |
| :--- | :--- | :--- |
| `React.memo(Comp)` | Rendered JSX output | Expensive leaf trees with stable props |
| `useMemo(fn, deps)` | Computed value / array / object | Heavy transforms or prop stability |
| `useCallback(fn, deps)` | Function reference | Callbacks passed to `memo` children or `useEffect` |
| `React.lazy` | Separate JS chunk | Heavy routes, modals, rich editors |

## Watch Out: Memoizing Cheap Work or Forgetting One Unstable Prop

Wrapping ``const fullName = useMemo(() => `${first} ${last}`, [first, last])`` wastes memory for zero gain. Worse, passing `style={{ color: "red" }}` inline to a `React.memo` child breaks memoization completely because `{ color: "red" }` is a new object every render! (Also note: the **React Compiler** in modern toolchains can auto-memoize many components, reducing manual `useMemo`/`useCallback` boilerplate.)

## Key Takeaways

- Always measure with the React DevTools Profiler before optimizing; memoization adds comparison and memory overhead.
- `React.memo` skips re-rendering a child only when every prop keeps the same `Object.is` reference—pair it with `useMemo` for objects/arrays and `useCallback` for functions.
- Use `React.lazy` and `<Suspense>` to code-split heavy routes, modals, and rich editors out of the initial JavaScript bundle.

## Related Chapters

- [Updating Objects & Arrays Immutably](/book/react/07-state-immutability)
- [Context API & Avoiding Prop Drilling](/book/react/14-context-api)
- [Custom Hooks](/book/react/15-custom-hooks)

## Practice

1. Record a flamegraph in React DevTools Profiler while typing in a form above a 2,000-row list, and identify which child re-renders unnecessarily.
2. Wrap the list in `React.memo`, stabilize its filtered array with `useMemo` and click handler with `useCallback`, and verify the profiler shows gray ("Did not render") bars.
3. Lazy-load a heavy `<MarkdownPreview />` component using `React.lazy` and `<Suspense fallback={<p>Loading...</p>}>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

In React DevTools Profiler, click **Record**, type a few characters in the parent form, and click **Stop**. The flamegraph will show the 2,000-row child list shaded yellow/green with *"Why did this render? The parent component rendered."*

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Combine all three memoization primitives so none of the child's props change reference when unrelated form state updates:

```jsx
const BigList = memo(function BigList({ rows, onPick }) {
  return <ul>{rows.map((r) => <li key={r.id} onClick={() => onPick(r.id)}>{r.name}</li>)}</ul>;
});

function Page({ rows, filter }) {
  const [draft, setDraft] = useState("");
  const visible = useMemo(() => rows.filter((r) => r.name.includes(filter)), [rows, filter]);
  const handlePick = useCallback((id) => console.log(id), []);

  return (
    <>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      <BigList rows={visible} onPick={handlePick} />
    </>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Move the component import into `React.lazy` and render it inside `<Suspense>`:

```jsx
const MarkdownPreview = lazy(() => import("./MarkdownPreview.jsx"));

function Editor({ showPreview, text }) {
  return showPreview ? (
    <Suspense fallback={<p>Loading...</p>}>
      <MarkdownPreview text={text} />
    </Suspense>
  ) : null;
}
```

</details>
