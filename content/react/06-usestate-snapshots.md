---
title: "06. State Fundamentals & Snapshots"
order: 6
readTime: "8 min"
level: "Beginner"
---

# State Fundamentals & Snapshots

Why does calling `setCount(count + 1)` three times in a single click handler still increment `count` by only `1`?

## The Mental Model: Every Render Is a Frozen Snapshot

Local `let` variables reset on every render and never tell React to repaint the screen. **`useState`** gives a component persistent memory between renders *and* schedules a re-render whenever its setter runs. Crucially, inside any single render, state behaves like a **frozen snapshot**: calling `setCount(count + 1)` does **not** change `count` in the currently running function—it schedules the *next* render with the new value.

## Why Three `setCount(count + 1)` Calls Only Add One

React also **batches** multiple state updates triggered inside the same event handler into a single re-render for performance.

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  function handleTripleBroken() {
    // In render #1, `count` is frozen at 0 for all three lines!
    setCount(count + 1); // schedules 0 + 1 = 1
    setCount(count + 1); // schedules 0 + 1 = 1
    setCount(count + 1); // schedules 0 + 1 = 1
    console.log(count);  // Still logs 0!
  }

  function handleTripleFixed() {
    // Updater functions receive the latest queued state `prev`
    setCount((prev) => prev + 1); // 0 -> 1
    setCount((prev) => prev + 1); // 1 -> 2
    setCount((prev) => prev + 1); // 2 -> 3
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={handleTripleBroken}>+3 (Broken)</button>
      <button onClick={handleTripleFixed}>+3 (Updater)</button>
    </div>
  );
}
```

## Lazy Initialization for Expensive Defaults

If your initial state requires expensive work (like parsing `localStorage`), pass a **function** to `useState(() => ...)` so React runs it only once on mount instead of on every re-render.

```jsx
// Runs parseSavedPrefs() on EVERY render, even though initial value is ignored after mount:
// const [prefs, setPrefs] = useState(parseSavedPrefs());

// Runs ONLY on the first render:
const [prefs, setPrefs] = useState(() => parseSavedPrefs());
```

## Watch Out: Reading State Right After Calling `setState`

Never write `setScore(score + 10); saveToApi(score);` expecting `score` to hold the new number. `score` is still the current render's snapshot. Compute `const nextScore = score + 10; setScore(nextScore); saveToApi(nextScore);` instead.

## Practice

1. Create a `StepCounter` with `+1`, `+5`, and `Reset` buttons using `useState(0)`.
2. Write a `"Double Bump"` button that calls `setCount(prev => prev + 1)` twice and verify it increments by `2` in a single render.
3. Initialize a `username` state lazily from `localStorage.getItem("username") ?? "Guest"` using `useState(() => ...)`.
