---
title: "10. useEffect & Synchronization"
order: 10
readTime: "5 min"
level: "Intermediate"
---

# useEffect & Synchronization

Why does React 18/19 run your `useEffect` *twice* in development—and why are half the `useEffect` calls in real codebases actually bugs?

## The Mental Model: Synchronizing with the Outside World

`useEffect` is **not** a lifecycle hook for reacting to user clicks or computing derived state. It is an escape hatch to **synchronize** your React component with an external system outside React—such as `setInterval`, `window.addEventListener`, `document.title`, WebSockets, or third-party chart libraries. Each effect declares *how to start* syncing and returns a **cleanup function** explaining *how to stop*.

## Dependency Arrays & Cleanup Functions

React runs your effect after committing DOM changes whenever any value in the dependency array changes, and runs the previous cleanup function first.

```jsx
import { useEffect, useState } from "react";

function WindowWidthBadge() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth);
    }

    window.addEventListener("resize", handleResize);
    // Cleanup runs before the next effect OR when the component unmounts
    return () => window.removeEventListener("resize", handleResize);
  }, []); // Empty array [] = sync only on mount/unmount

  return <span>Viewport: {width}px</span>;
}
```

| Dependency Array | When Effect Runs | Typical Use |
| :--- | :--- | :--- |
| `[userId]` | Mount + whenever `userId` changes | Syncing document title or subscribing to `userId` |
| `[]` | Once on mount (twice in dev Strict Mode) | Global listeners, timers |
| Omitted (no array) | After **every** render | Rarely needed; easy infinite-loop trap |

## Why Strict Mode Runs Effects Twice in Development

In development, `<StrictMode>` intentionally mounts, cleans up, and re-mounts components to expose missing cleanups! If your timer speeds up or your listener fires twice, your cleanup function is missing or broken.

## When You DON'T Need `useEffect`

- **Transforming data for render** (filtering a list, formatting a name) -> Compute directly during render.
- **Handling user events** (sending a POST request on button click) -> Put the logic inside `handleClick`, not an effect watching state.

```jsx
// Anti-pattern: chaining state + effect for derived values
const [items, setItems] = useState([]);
const [count, setCount] = useState(0);
useEffect(() => setCount(items.length), [items]); // Causes extra wasted render!

// Clean: derive directly during render
const count = items.length;
```

```diagram
{
  "type": "flow",
  "title": "useEffect Mount -> Cleanup -> Re-run Cycle",
  "caption": "Effects run after React commits DOM updates. Whenever dependencies change (or before unmount), React invokes the previous cleanup before running the fresh effect.",
  "nodes": [
    { "label": "1. Mount + Commit", "sub": "DOM painted first", "tone": "default" },
    { "label": "2. Run Effect", "sub": "Start listener/sub", "tone": "emerald" },
    { "label": "3. Deps Change", "sub": "Re-render & commit", "tone": "amber" },
    { "label": "4. Run Cleanup", "sub": "Stop old listener", "tone": "rose" },
    { "label": "5. Re-run Effect", "sub": "Sync with new deps", "tone": "accent" }
  ],
  "edges": ["after paint", "dep updated", "before next", "fresh closure"]
}
```

## Watch Out: Omitting Dependencies or Creating Infinite Loops

Never lie to the dependency array by suppressing ESLint warnings—stale closures will read outdated state. Conversely, calling `setState` unconditionally inside an effect with no dependency array (or an object recreated every render in `[opts]`) triggers an infinite render loop.

## Key Takeaways

- `useEffect` synchronizes React components with external systems (timers, DOM listeners, subscriptions)—never use it for derived state or click handlers.
- Always return a cleanup function that undoes what the effect started (`clearInterval`, `removeEventListener`, `abort()`).
- React Strict Mode mounts, cleans up, and re-mounts components in development specifically to expose missing cleanup functions.

## Related Chapters

- [Data Fetching, Loading & Race Conditions](/book/react/11-data-fetching-patterns)
- [Derived State & Lifting State Up](/book/react/08-derived-state-lifting)
- [Custom Hooks](/book/react/15-custom-hooks)

## Practice

1. Build a `Stopwatch` component using `useEffect` and `setInterval` that clears the interval in its cleanup function.
2. Synchronize `document.title` with an `unreadCount` state variable using `[unreadCount]` as the dependency array.
3. Audit a component that uses `useEffect` to compute `fullName` from `firstName` + `lastName` and remove the effect completely.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use an updater function `setSeconds((s) => s + 1)` inside `setInterval` and clear the interval on cleanup:

```jsx
function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div>
      <p>{seconds}s</p>
      <button onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Start"}</button>
    </div>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Update `document.title` whenever `unreadCount` changes and restore the default title on unmount:

```jsx
useEffect(() => {
  const prevTitle = document.title;
  document.title = unreadCount > 0 ? `(${unreadCount}) Inbox` : "Inbox";
  return () => {
    document.title = prevTitle;
  };
}, [unreadCount]);
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Deleting the redundant `useState` and `useEffect` eliminates a wasted second render pass:

```jsx
function Greeting({ firstName, lastName }) {
  const fullName = `${firstName} ${lastName}`;
  return <h1>Hello, {fullName}</h1>;
}
```

</details>
