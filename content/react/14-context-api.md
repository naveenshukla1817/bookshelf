---
title: "14. Context API & Avoiding Prop Drilling"
order: 14
readTime: "8 min"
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

## Watch Out: Inline Objects in `Provider value={{ ... }}`

Passing `value={{ user, login }}` creates a brand-new object reference every time the Provider re-renders, forcing *every* consumer to re-render even if `user` didn't change. Wrap the value in `useMemo(() => ({ user, login }), [user, login])` or split `state` and `dispatch`.

## Practice

1. Create an `AuthContext` with `AuthProvider` and a custom `useAuth()` hook that throws a clear error if used outside the provider.
2. Refactor a combined `{ state, dispatch }` context into separate `StateContext` and `DispatchContext` providers.
3. Verify with `console.log` inside an `<AddTaskButton />` that uses only `DispatchContext` that it does not re-render when tasks are toggled.
