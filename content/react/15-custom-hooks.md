---
title: "15. Custom Hooks"
order: 15
readTime: "4 min"
level: "Intermediate"
---

# Custom Hooks

Why must every React hook start with `use`—and how can extracting three reusable custom hooks shrink a 150-line component down to 25 readable lines?

## The Mental Model: Sharing Stateful Logic, Not State

Before hooks, sharing stateful behavior (like syncing `localStorage` or debouncing search input) required awkward wrapper components. **Custom Hooks** are plain JavaScript functions whose names start with `use` and that call built-in hooks (`useState`, `useEffect`, `useRef`) inside. Crucially, each component calling `useLocalStorage()` gets its **own isolated state**, not shared global state.

## The Rules of Hooks (Non-Negotiable!)

React tracks hook calls by **call order** on every render. Break that order, and React pairs the wrong state with the wrong hook:
1. **Only call hooks at the top level** — never inside `if`, `for`, `switch`, or after an early `return`.
2. **Only call hooks from React components or custom hooks** — never inside regular helpers or event handlers.

## Three Real-World Custom Hooks: `useLocalStorage`, `useDebounce`, `useMediaQuery`

```jsx
// 1. useLocalStorage — state persisted across page reloads
import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
```

```jsx
// 2. useDebounce — delays fast-changing values (like search text)
export function useDebounce(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
```

```jsx
// 3. useMediaQuery — reactive CSS media query listener
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
```

| Hook | Input | Return Value |
| :--- | :--- | :--- |
| `useLocalStorage(key, init)` | Storage key + fallback | `[value, setValue]` |
| `useDebounce(value, ms)` | Rapidly changing value | Settled value after `ms` |
| `useMediaQuery(query)` | CSS query string | Boolean `matches` |

## Watch Out: Returning Unstable Inline Functions Without `useCallback`

If your custom hook returns a helper function (e.g. `const reset = () => setValue(initialValue)`) and callers put `reset` in a `useEffect` dependency array, recreating `reset` on every render can cause effect loops. Wrap returned callbacks in `useCallback` when appropriate.

## Key Takeaways

- Custom hooks extract reusable stateful logic (`useLocalStorage`, `useDebounce`, `useMediaQuery`) into functions named `use*`.
- Each component calling a custom hook gets its own isolated state—custom hooks share *logic*, not state.
- Follow the Rules of Hooks strictly: call hooks only at the top level of React components or other custom hooks, never inside conditions or loops.

## Related Chapters

- [useEffect & Synchronization](/book/react/10-useeffect-lifecycle)
- [Performance: memo, useMemo & useCallback](/book/react/16-performance-memoization)
- [Capstone: Interactive Study Tracker App](/book/react/22-capstone-study-dashboard)

## Practice

1. Build a search bar using `useDebounce(query, 400)` so an expensive filter or fetch only runs after the user pauses typing.
2. Persist a user's selected sidebar filter using `useLocalStorage("filter", "all")` and verify it survives a browser refresh.
3. Use `useMediaQuery("(max-width: 768px)")` to switch a navigation bar between a full horizontal menu and a compact drawer toggle.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Drive the `<input>` immediately from `query` so typing feels responsive, and trigger the search effect from `debouncedQuery`:

```jsx
function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    onSearch(debouncedQuery);
  }, [debouncedQuery, onSearch]);

  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Swap `useState("all")` for `useLocalStorage("filter", "all")`; the lazy initializer reads `"filter"` on mount and the effect writes updates back:

```jsx
function Sidebar() {
  const [filter, setFilter] = useLocalStorage("filter", "all");
  return (
    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      <option value="all">All</option>
      <option value="active">Active</option>
    </select>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Conditionally render either the mobile drawer toggle or desktop links based on the reactive `isMobile` boolean:

```jsx
function Navbar() {
  const isMobile = useMediaQuery("(max-width: 768px)");
  return isMobile ? <button>Menu</button> : <nav>Home | Docs | Pricing</nav>;
}
```

</details>
