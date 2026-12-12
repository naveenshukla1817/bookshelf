---
title: "12. useRef Beyond DOM Focus"
order: 12
readTime: "5 min"
level: "Intermediate"
---

# useRef Beyond DOM Focus

Why does mutating `ref.current` survive every re-render like `useState`—yet never trigger a re-render itself?

## The Mental Model: A Secret Locker Outside the Render Cycle

Think of **`useRef(initialValue)`** as a plain JavaScript box `{ current: initialValue }` that React keeps alive across renders without watching it. Unlike `useState`, changing `ref.current = 42` happens **immediately** (not as a queued snapshot) and **does not re-render** the component. That makes `useRef` perfect for two jobs:
1. Holding references to real DOM nodes (for `.focus()`, `.scrollIntoView()`, or measuring sizes).
2. Storing mutable non-visual values like `setTimeout` IDs, WebSocket instances, or previous values.

## Job 1: Accessing DOM Nodes Safely

Pass the ref to a JSX element's `ref` prop. React populates `inputRef.current` after mounting and resets it to `null` on unmount. In **React 19**, function components accept `ref` directly as a normal prop—no `forwardRef` wrapper required!

```jsx
import { useRef } from "react";

// React 19: ref works directly as a prop on custom components too!
function SearchInput({ ref, ...props }) {
  return <input ref={ref} {...props} />;
}

export default function CommandBar() {
  const inputRef = useRef(null);

  return (
    <div>
      <SearchInput ref={inputRef} placeholder="Press button to focus..." />
      <button onClick={() => inputRef.current?.focus()}>Focus Input</button>
    </div>
  );
}
```

## Job 2: Mutable Timer IDs Without Wasted Renders

If a countdown timer stores its `intervalId` in `useState`, calling `setIntervalId(id)` triggers a pointless extra re-render. Store it in a `ref` instead.

```jsx
function HoldButton() {
  const timerRef = useRef(null);

  function startTimer() {
    timerRef.current = setTimeout(() => alert("Held for 1 second!"), 1000);
  }

  function cancelTimer() {
    clearTimeout(timerRef.current);
  }

  return (
    <button onMouseDown={startTimer} onMouseUp={cancelTimer}>
      Hold 1s
    </button>
  );
}
```

| Hook | Persists Across Renders? | Updating Triggers Re-render? | When to Use |
| :--- | :--- | :--- | :--- |
| `let x = 0` | No (resets every render) | No | Temporary calculations inside one render |
| `useRef(0)` | Yes | No | DOM elements, timer IDs, imperative handles |
| `useState(0)` | Yes | Yes | Anything displayed in JSX |

## Watch Out: Reading or Writing `ref.current` During Render

Never read or write `ref.current` inside the main render body to compute JSX (e.g., `renderCount.current += 1` shown in `<p>`). Because ref mutations don't trigger re-renders and break React's purity rules, keep ref reads/writes inside **event handlers** or **`useEffect`**.

## Key Takeaways

- `useRef` returns a persistent `{ current }` container whose mutations happen immediately without triggering re-renders.
- Use refs for imperative DOM access (`.focus()`, `.scrollIntoView()`) and non-visual mutable values like timer IDs or previous values.
- In React 19, custom components receive `ref` as a normal prop directly without needing `forwardRef`.

## Related Chapters

- [useEffect & Synchronization](/book/react/10-useeffect-lifecycle)
- [State Fundamentals & Snapshots](/book/react/06-usestate-snapshots)
- [Error Boundaries, Portals & Modals](/book/react/19-error-boundaries-portals)

## Practice

1. Build an `"Add Comment"` panel where clicking `"Reply"` automatically calls `textareaRef.current?.focus()`.
2. Implement a `DebouncedAlert` button that uses `timerRef` to delay an action by 1 second and cancels it if clicked again before time runs out.
3. Wrap a custom `<FancyInput ref={...} />` using React 19's direct `ref` prop and focus it from its parent.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Attach `textareaRef` to `<textarea>` and call `.focus()` inside the `"Reply"` click handler:

```jsx
function CommentPanel() {
  const textareaRef = useRef(null);

  return (
    <div>
      <button onClick={() => textareaRef.current?.focus()}>Reply</button>
      <textarea ref={textareaRef} placeholder="Write a reply..." />
    </div>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Clear any pending timeout stored in `timerRef.current` before scheduling a new 1,000ms timer:

```jsx
function DebouncedAlert() {
  const timerRef = useRef(null);

  function handleClick() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => alert("Saved!"), 1000);
  }

  return <button onClick={handleClick}>Save (1s debounce)</button>;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Accept `ref` directly in the child component's props and forward it to the underlying `<input>`:

```jsx
function FancyInput({ label, ref, ...rest }) {
  return (
    <label>
      {label}
      <input ref={ref} className="fancy" {...rest} />
    </label>
  );
}

function Parent() {
  const inputRef = useRef(null);
  return (
    <>
      <FancyInput ref={inputRef} label="Name" />
      <button onClick={() => inputRef.current?.focus()}>Focus</button>
    </>
  );
}
```

</details>
