---
title: "06. State Fundamentals & Snapshots"
order: 6
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "State Snapshot & Batch Queue",
  "caption": "Each render freezes state as a snapshot. Calling setCount(count + 1) three times queues [1, 1, 1]; use updater functions (prev => prev + 1) to stack updates.",
  "nodes": [
    { "label": "Render #1", "sub": "count snapshot = 0", "tone": "default" },
    { "label": "Click Handler", "sub": "3x setCount(c + 1)", "tone": "amber" },
    { "label": "Batch Queue", "sub": "[1, 1, 1] -> 1", "tone": "rose" },
    { "label": "Render #2", "sub": "count snapshot = 1", "tone": "emerald" }
  ],
  "edges": ["reads 0", "queues", "commits"]
}
```

## Watch Out: Reading State Right After Calling `setState`

Never write `setScore(score + 10); saveToApi(score);` expecting `score` to hold the new number. `score` is still the current render's snapshot. Compute `const nextScore = score + 10; setScore(nextScore); saveToApi(nextScore);` instead.

## Key Takeaways

- Every render sees a frozen snapshot of state; calling `setState` schedules the *next* render instead of mutating the current variable.
- React batches multiple state updates in the same handler into one re-render; pass an updater `prev => ...` when computing from the latest queued value.
- Pass an initializer function `useState(() => expensiveWork())` so expensive defaults only run once on mount.

## Related Chapters

- [Setup & How React Thinks](/book/react/01-setup-how-react-thinks)
- [Updating Objects & Arrays Immutably](/book/react/07-state-immutability)
- [useReducer for Complex State](/book/react/13-usereducer-complex-state)

## Practice

1. Create a `StepCounter` with `+1`, `+5`, and `Reset` buttons using `useState(0)`.
2. Write a `"Double Bump"` button that calls `setCount(prev => prev + 1)` twice and verify it increments by `2` in a single render.
3. Initialize a `username` state lazily from `localStorage.getItem("username") ?? "Guest"` using `useState(() => ...)`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Use functional updaters for `+1` and `+5`, and pass `0` directly to reset:

```jsx
function StepCounter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
      <button onClick={() => setCount((c) => c + 5)}>+5</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Because updater functions receive the latest queued value `prev`, calling `setCount((prev) => prev + 1)` twice queues `0 -> 1` and then `1 -> 2` before React performs a single batched re-render:

```jsx
<button
  onClick={() => {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  }}
>
  Double Bump
</button>
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Passing an arrow function avoids calling `localStorage.getItem` on every subsequent re-render:

```jsx
const [username, setUsername] = useState(
  () => localStorage.getItem("username") ?? "Guest"
);
```

</details>
