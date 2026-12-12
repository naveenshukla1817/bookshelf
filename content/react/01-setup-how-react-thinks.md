---
title: "01. Setup & How React Thinks"
order: 1
readTime: "5 min"
level: "Beginner"
---

# Setup & How React Thinks

Why does manually updating DOM nodes turn simple UIs into spaghetti bugs—and how does React's `UI = f(state)` model keep complex screens predictable?

## The Mental Model: Blueprints Instead of Manual Carpentry

In vanilla JavaScript, you act like a carpenter chasing every change: find `#badge`, update its text, toggle a class, remove a child, and hope no earlier step left stale state behind. In **React**, you describe *what* the UI should look like for a given state: **`UI = f(state)`**. When state changes, React calls your component function again to produce a lightweight **Virtual DOM** description of the new tree, compares ("diffs") it against the previous tree, and applies only the minimal real DOM updates needed (**reconciliation**).

| Approach | How Updates Happen | Failure Mode |
| :--- | :--- | :--- |
| Imperative DOM (`querySelector`) | You mutate nodes step by step | Forgotten updates & out-of-sync views |
| Declarative React (`UI = f(state)`) | You return UI for current state | React diffs & patches DOM automatically |

## Setting Up React with Vite or Next.js

For client-side apps and learning, **Vite** starts in milliseconds. For full-stack apps with Server Components and built-in routing, choose **Next.js**.

```bash
# Option 1: Fast SPA setup with Vite
npm create vite@latest my-react-app -- --template react
cd my-react-app
npm install
npm run dev

# Option 2: Full-stack React framework with Next.js
npx create-next-app@latest my-next-app
```

In a Vite project, `src/main.jsx` mounts your root `<App />` component into a single `<div id="root"></div>` inside `index.html`.

```jsx
// src/main.jsx — entry point connecting React to the browser DOM
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

## Your First Declarative Component

A React component is a JavaScript function whose name starts with a **capital letter** and returns UI markup (JSX).

```jsx
// src/App.jsx — UI is a pure projection of `unreadCount`
import { useState } from "react";

export default function App() {
  const [unreadCount, setUnreadCount] = useState(3);

  return (
    <main>
      <h1>Inbox ({unreadCount})</h1>
      <button onClick={() => setUnreadCount(0)}>Mark all read</button>
    </main>
  );
}
```

You never call `document.querySelector("h1").textContent = ...`. Clicking the button updates `unreadCount`, and React reconciles just the text inside `<h1>`.

```diagram
{
  "type": "flow",
  "title": "Trigger -> Render -> Commit Lifecycle",
  "caption": "State changes trigger a pure render pass to build a Virtual DOM tree, which React diffs and commits minimally to the browser DOM.",
  "nodes": [
    { "label": "1. Trigger", "sub": "Mount or setState", "tone": "amber" },
    { "label": "2. Render", "sub": "Call App() -> VDOM", "tone": "accent" },
    { "label": "3. Reconcile", "sub": "Diff prev vs next", "tone": "default" },
    { "label": "4. Commit", "sub": "Patch real DOM", "tone": "emerald" }
  ],
  "edges": ["schedules", "produces", "minimal diff"]
}
```

## Watch Out: Calling Components Like Regular Functions

Never write `App()` directly inside JSX or render code—always use `<App />`. Calling `App()` as a plain function bypasses React's fiber tree, breaking hooks (`useState`, `useEffect`) and reconciliation boundaries.

## Key Takeaways

- React models interfaces declaratively as `UI = f(state)`, replacing manual DOM mutations with predictable re-renders.
- Components are capitalized JavaScript functions rendered as `<Component />`, never called directly as `Component()`.
- After each trigger, React renders a Virtual DOM snapshot, diffs it against the previous tree, and commits only minimal DOM patches.

## Related Chapters

- [JSX & Component Fundamentals](/book/react/02-jsx-components)
- [State Fundamentals & Snapshots](/book/react/06-usestate-snapshots)
- [DOM & Events in JavaScript](/book/javascript/04-dom-events)

## Practice

1. Scaffold a new React project with `npm create vite@latest` and inspect `index.html` and `src/main.jsx`.
2. Edit `src/App.jsx` so a button toggles a `isOnline` boolean between `"Online"` and `"Offline"`.
3. Open React DevTools in your browser and watch the component tree highlight only the text node that updates on click.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Running `npm create vite@latest my-react-app -- --template react` generates an `index.html` containing a single `<div id="root"></div>` mount point and a `src/main.jsx` that calls `createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>)`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Store `isOnline` with `useState(true)` and flip it using the functional updater:

```jsx
import { useState } from "react";

export default function App() {
  const [isOnline, setIsOnline] = useState(true);

  return (
    <main>
      <p>Status: {isOnline ? "Online" : "Offline"}</p>
      <button onClick={() => setIsOnline((prev) => !prev)}>Toggle Status</button>
    </main>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In React DevTools Components tab, enable **"Highlight updates when components render"**. Clicking the toggle button flashes the `<App />` outline while the browser Elements inspector highlights only the updated text node inside `<p>`—demonstrating surgical reconciliation rather than rebuilding the whole DOM.

</details>
