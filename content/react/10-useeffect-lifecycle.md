---
title: "10. useEffect & Synchronization"
order: 10
readTime: "9 min"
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

## Watch Out: Omitting Dependencies or Creating Infinite Loops

Never lie to the dependency array by suppressing ESLint warnings—stale closures will read outdated state. Conversely, calling `setState` unconditionally inside an effect with no dependency array (or an object recreated every render in `[opts]`) triggers an infinite render loop.

## Practice

1. Build a `Stopwatch` component using `useEffect` and `setInterval` that clears the interval in its cleanup function.
2. Synchronize `document.title` with an `unreadCount` state variable using `[unreadCount]` as the dependency array.
3. Audit a component that uses `useEffect` to compute `fullName` from `firstName` + `lastName` and remove the effect completely.
