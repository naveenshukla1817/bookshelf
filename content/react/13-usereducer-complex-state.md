---
title: "13. useReducer for Complex State"
order: 13
readTime: "6 min"
level: "Intermediate"
---

# useReducer for Complex State

Why do four interdependent `useState` setters inside one event handler start producing impossible UI states—and how does `useReducer` turn scattered transitions into one testable state machine?

## The Mental Model: Describe *What Happened*, Not *How to Mutate*

With `useState`, every event handler must manually remember every piece of state to update (`setItems(...)`, `setError(null)`, `setSubmitting(false)`). **`useReducer`** moves all transition rules out of your UI components into a single **pure function** `(state, action) => nextState`. Instead of calling multiple setters, components simply `dispatch({ type: "ADD_ITEM", payload })`—describing *what happened*, while the reducer guarantees every transition stays consistent.

## Pure Reducers & Discriminated-Union Actions

A reducer must **never mutate `state`** directly or trigger side effects (`fetch`, `localStorage`). Given the same `state` and `action`, it always returns the exact same `nextState`.

```jsx
import { useReducer } from "react";

const initialState = { items: [], filter: "all" };

function tasksReducer(state, action) {
  switch (action.type) {
    case "ADDED":
      return {
        ...state,
        items: [...state.items, { id: action.id, title: action.title, done: false }],
      };
    case "TOGGLED":
      return {
        ...state,
        items: state.items.map((t) =>
          t.id === action.id ? { ...t, done: !t.done } : t
        ),
      };
    case "FILTER_SET":
      return { ...state, filter: action.filter };
    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

export default function TaskBoard() {
  const [state, dispatch] = useReducer(tasksReducer, initialState);

  return (
    <div>
      <button onClick={() => dispatch({ type: "ADDED", id: Date.now(), title: "Review hooks" })}>
        Add Task
      </button>
      <button onClick={() => dispatch({ type: "FILTER_SET", filter: "done" })}>
        Show Done ({state.items.filter((i) => i.done).length})
      </button>
    </div>
  );
}
```

## Choosing Between `useState` and `useReducer`

| Scenario | Best Choice | Why |
| :--- | :--- | :--- |
| Single boolean, string, or counter | `useState` | Minimal boilerplate |
| Multiple sub-values updating together | `useReducer` | Prevents partial/invalid states |
| Complex logic you want to unit-test without DOM | `useReducer` | Reducer is a plain JS function |

```diagram
{
  "type": "flow",
  "title": "useReducer Action Dispatch Cycle",
  "caption": "Event handlers dispatch plain action objects describing what happened. The pure reducer computes a new state object from (state, action), triggering a re-render.",
  "nodes": [
    { "label": "1. UI Event", "sub": "User clicks button", "tone": "default" },
    { "label": "2. dispatch()", "sub": "{ type, payload }", "tone": "amber" },
    { "label": "3. Pure Reducer", "sub": "(state, action)=>next", "tone": "accent" },
    { "label": "4. Re-render", "sub": "UI reflects nextState", "tone": "emerald" }
  ],
  "edges": ["triggers", "sends action", "returns copy"]
}
```

## Watch Out: Mutating `state` Inside a `switch` Case

Writing `state.items.push(newItem); return state;` inside a reducer breaks React just like mutating `useState`: `Object.is(state, state)` is `true`, so React skips re-rendering! Always return a fresh `{ ...state, ... }` object.

## Key Takeaways

- `useReducer` centralizes complex, interdependent state transitions into one pure `(state, action) => nextState` function.
- Components `dispatch` descriptive actions (`{ type: "ADDED", ... }`) instead of coordinating multiple `useState` setters.
- Reducers must stay pure and immutable—never mutate `state` in place or run side effects inside `switch` cases.

## Related Chapters

- [State Fundamentals & Snapshots](/book/react/06-usestate-snapshots)
- [Context API & Avoiding Prop Drilling](/book/react/14-context-api)
- [Capstone: Interactive Study Tracker App](/book/react/22-capstone-study-dashboard)

## Practice

1. Write a pure `cartReducer` handling `"ADD"`, `"REMOVE"`, `"SET_QTY"`, and `"CLEAR"` actions and test it with plain `console.assert` calls outside React.
2. Convert a component with three `useState` hooks (`status`, `data`, `error`) into a single `useReducer` with `"FETCH_START"`, `"FETCH_SUCCESS"`, and `"FETCH_ERROR"` actions.
3. Add a third optional initializer argument to `useReducer(reducer, initialArg, init)` to load saved tasks from `localStorage` once on mount.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Because the reducer is pure JavaScript, you can invoke and assert on it directly without mounting any components:

```jsx
function cartReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [...state, { ...action.item, qty: 1 }];
    case "REMOVE":
      return state.filter((i) => i.id !== action.id);
    case "SET_QTY":
      return state.map((i) => (i.id === action.id ? { ...i, qty: action.qty } : i));
    case "CLEAR":
      return [];
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

const s1 = cartReducer([], { type: "ADD", item: { id: 1, name: "Book" } });
console.assert(s1.length === 1 && s1[0].qty === 1, "ADD failed");
const s2 = cartReducer(s1, { type: "SET_QTY", id: 1, qty: 3 });
console.assert(s2[0].qty === 3, "SET_QTY failed");
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Every async transition resets stale fields atomically inside one reducer case:

```jsx
function fetchReducer(state, action) {
  switch (action.type) {
    case "FETCH_START":
      return { status: "loading", data: null, error: null };
    case "FETCH_SUCCESS":
      return { status: "success", data: action.data, error: null };
    case "FETCH_ERROR":
      return { status: "error", data: null, error: action.error };
    default:
      return state;
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Pass the storage key as the second argument and a lazy `init` loader as the third argument so `JSON.parse` runs only once:

```jsx
function initTasks(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  } catch {
    return [];
  }
}

const [tasks, dispatch] = useReducer(tasksReducer, "tasks-v1", initTasks);
```

</details>
