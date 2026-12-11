---
title: "13. useReducer for Complex State"
order: 13
readTime: "9 min"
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

## Watch Out: Mutating `state` Inside a `switch` Case

Writing `state.items.push(newItem); return state;` inside a reducer breaks React just like mutating `useState`: `Object.is(state, state)` is `true`, so React skips re-rendering! Always return a fresh `{ ...state, ... }` object.

## Practice

1. Write a pure `cartReducer` handling `"ADD"`, `"REMOVE"`, `"SET_QTY"`, and `"CLEAR"` actions and test it with plain `console.assert` calls outside React.
2. Convert a component with three `useState` hooks (`status`, `data`, `error`) into a single `useReducer` with `"FETCH_START"`, `"FETCH_SUCCESS"`, and `"FETCH_ERROR"` actions.
3. Add a third optional initializer argument to `useReducer(reducer, initialArg, init)` to load saved tasks from `localStorage` once on mount.
