---
title: "14. Context API & Avoiding Prop Drilling"
order: 14
readTime: "5 min"
level: "Intermediate"
---

# Context API & Avoiding Prop Drilling

Why does wrapping your entire app in one giant Context object re-render unrelated buttons on every keystroke—and how does splitting State and Dispatch contexts fix it?

## The Mental Model: Wireless Broadcast Through the Component Tree

Props travel step-by-step from parent to child. **Context** lets a parent component broadcast a value to *any* descendant below it—no matter how deeply nested—without threading props through intermediate components. Think of `<Provider>` as a radio tower and `useContext(MyContext)` as a radio tuned to that frequency.

## Creating and Consuming a Context

```jsx
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
```

## Splitting State and Dispatch Contexts for Performance

Every component calling `useContext(AppContext)` re-renders whenever *any* property in `value` changes. If a `<ToolbarButton>` only needs `dispatch` (to add an item) and never reads `items`, putting `{ state, dispatch }` in one Context forces `<ToolbarButton>` to re-render whenever `state` changes! Split them into two contexts—`dispatch` from `useReducer` is guaranteed by React to stay referentially stable forever.

```jsx
const TasksStateContext = createContext(null);
const TasksDispatchContext = createContext(null);

export function TasksProvider({ children }) {
  const [state, dispatch] = useReducer(tasksReducer, initialState);
  return (
    <TasksStateContext.Provider value={state}>
      <TasksDispatchContext.Provider value={dispatch}>
        {children}
      </TasksDispatchContext.Provider>
    </TasksStateContext.Provider>
  );
}

// Components that only call useTasksDispatch() NEVER re-render when state changes!
```

| Pattern | When to Use |
| :--- | :--- |
| Component composition (`children`) | Passing 1–2 slots down 2–3 levels (simplest!) |
| Split Context (`State` + `Dispatch`) | App-wide theme, auth user, or reducer state |
| Zustand / Redux / TanStack Query | High-frequency updates or server cache |

```diagram
{
  "type": "tree",
  "title": "Context Provider vs Prop Drilling Tree",
  "caption": "Context broadcasts value directly from <ThemeProvider> to any descendant calling useTheme(), bypassing intermediate <Layout /> and <Sidebar /> layers.",
  "nodes": [
    { "id": "prov", "label": "<ThemeProvider>", "sub": "value={theme}", "x": 280, "y": 38, "tone": "amber" },
    { "id": "layout", "label": "<Layout />", "sub": "no theme prop!", "x": 140, "y": 122, "tone": "default" },
    { "id": "side", "label": "<Sidebar />", "sub": "no theme prop!", "x": 420, "y": 122, "tone": "default" },
    { "id": "main", "label": "<Content />", "sub": "reads nothing", "x": 140, "y": 208, "tone": "default" },
    { "id": "btn", "label": "<ThemeButton />", "sub": "useTheme()", "x": 320, "y": 208, "tone": "emerald" }
  ],
  "edges": [
    { "from": "prov", "to": "layout", "directed": true },
    { "from": "prov", "to": "side", "directed": true },
    { "from": "layout", "to": "main", "directed": true },
    { "from": "side", "to": "btn", "directed": true },
    { "from": "prov", "to": "btn", "label": "ctx", "directed": true, "tone": "amber" }
  ],
  "badges": [
    { "label": "Skips middle layers", "x": 445, "y": 54, "tone": "emerald" }
  ]
}
```

## Watch Out: Inline Objects in `Provider value={{ ... }}`

Passing `value={{ user, login }}` creates a brand-new object reference every time the Provider re-renders, forcing *every* consumer to re-render even if `user` didn't change. Wrap the value in `useMemo(() => ({ user, login }), [user, login])` or split `state` and `dispatch`.

## Key Takeaways

- Context lets deeply nested components read shared values (`useContext`) without threading props through unrelated intermediate wrappers.
- Wrap `useContext` in a custom hook (like `useTheme()`) that throws a helpful error if rendered outside its `<Provider>`.
- Split `StateContext` and `DispatchContext` (or memoize `value`) so action-only consumers don't re-render on every state change.

## Related Chapters

- [Props & Component Composition](/book/react/03-props-composition)
- [useReducer for Complex State](/book/react/13-usereducer-complex-state)
- [Performance: memo, useMemo & useCallback](/book/react/16-performance-memoization)

## Practice

1. Create an `AuthContext` with `AuthProvider` and a custom `useAuth()` hook that throws a clear error if used outside the provider.
2. Refactor a combined `{ state, dispatch }` context into separate `StateContext` and `DispatchContext` providers.
3. Verify with `console.log` inside an `<AddTaskButton />` that uses only `DispatchContext` that it does not re-render when tasks are toggled.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Initialize the context with `null` and guard inside `useAuth()` so missing providers fail loudly:

```jsx
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({ user, setUser }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Nest two providers so `StateContext` holds `state` and `DispatchContext` holds React's stable `dispatch` function:

```jsx
const StateContext = createContext(null);
const DispatchContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

When `<AddTaskButton />` only calls `useContext(DispatchContext)`, toggling a task updates `StateContext`'s `value` while `DispatchContext`'s `dispatch` reference stays `Object.is`-identical—so `<AddTaskButton />` skips re-rendering (provided it isn't re-rendered by a parent or is wrapped in `React.memo`).

</details>
