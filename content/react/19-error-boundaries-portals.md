---
title: "19. Error Boundaries, Portals & Modals"
order: 19
readTime: "6 min"
level: "Advanced"
---

# Error Boundaries, Portals & Modals

Why does a single `undefined.map()` crash inside one sidebar widget unmount your entire React application—and why does `z-index: 9999` still fail to put a modal above a parent with `overflow: hidden`?

## The Mental Model: Blast-Radius Isolation & DOM Escape

Two distinct architectural walls protect complex UIs:
1. **Error Boundaries** act like circuit breakers in a house: if one widget throws during render, the boundary catches it and swaps in a clean fallback UI instead of crashing the whole page.
2. **Portals** (`createPortal`) let a component render its real DOM nodes directly into `document.body`—escaping parent CSS clipping (`overflow: hidden`, `transform`, stacking contexts)—while *still* staying connected to React's Context and event bubbling!

## Catching Render Crashes with `ErrorBoundary`

`try/catch` only works in imperative code, not around JSX. React still uses a small class component (or the popular `react-error-boundary` package) to implement `getDerivedStateFromError` and `componentDidCatch`.

```jsx
import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true }; // Render fallback UI on next pass
  }

  componentDidCatch(error, info) {
    console.error("Widget crashed:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>Something went wrong in this panel.</p>
          <button onClick={() => this.setState({ hasError: false })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

## Accessible Modals with `createPortal`

When building a modal dialog (or using native `<dialog>`), render via `createPortal`, trap or move initial focus inside, and close on `Escape`.

```jsx
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function Modal({ isOpen, onClose, title, children }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus(); // Move keyboard focus into modal

    const onKeyDown = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()} // Keep clicks inside modal from closing it
      >
        <h2 id="modal-title">{title}</h2>
        {children}
        <button ref={closeBtnRef} onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body
  );
}
```

| Problem | What Error Boundaries Catch | What They Do NOT Catch |
| :--- | :--- | :--- |
| Render-phase errors (`obj.foo.bar`) | Yes | — |
| Event handlers (`onClick`), `setTimeout`, async `fetch` | No (use `try/catch`) | Must handle explicitly |

```diagram
{
  "type": "tree",
  "title": "Error Boundary Catch Tree",
  "caption": "When <BuggyWidget /> throws during render, <ErrorBoundary> catches the error and renders a fallback UI, isolating the crash so <Navbar /> stays interactive.",
  "nodes": [
    { "id": "app", "label": "<App />", "x": 280, "y": 38, "tone": "default" },
    { "id": "nav", "label": "<Navbar />", "sub": "stays alive!", "x": 135, "y": 124, "tone": "emerald" },
    { "id": "eb", "label": "<ErrorBoundary>", "sub": "shows fallback", "x": 405, "y": 124, "tone": "amber" },
    { "id": "widget", "label": "<BuggyWidget />", "sub": "throws in render", "x": 405, "y": 212, "tone": "rose" }
  ],
  "edges": [
    { "from": "app", "to": "nav", "directed": true, "tone": "emerald" },
    { "from": "app", "to": "eb", "directed": true },
    { "from": "eb", "to": "widget", "label": "catch", "directed": true, "tone": "amber" }
  ],
  "badges": [
    { "label": "Blast radius isolated", "x": 150, "y": 208, "tone": "emerald" }
  ]
}
```

## Watch Out: Expecting Error Boundaries to Catch Click Handler Errors

Error Boundaries only catch errors thrown **during rendering, constructors, or lifecycle methods**. An unhandled `throw` inside `onClick` or an `async` callback will *not* trigger `getDerivedStateFromError`—always wrap async/event logic in `try/catch` and store error state normally.

## Key Takeaways

- Error Boundaries isolate render-phase crashes to a subtree fallback UI instead of unmounting the entire React application.
- Event handlers, timers, and `async` callbacks are outside Error Boundaries—handle those with `try/catch` and error state.
- `createPortal(jsx, document.body)` escapes parent CSS `overflow: hidden` and stacking contexts while preserving React Context and event bubbling.

## Related Chapters

- [useRef Beyond DOM Focus](/book/react/12-useref-dom-escape)
- [Event Handling & Synthetic Events](/book/react/05-events-handlers)
- [Props & Component Composition](/book/react/03-props-composition)

## Practice

1. Wrap a `<BuggyWidget />` inside `<ErrorBoundary>` alongside a healthy `<Navbar />`, trigger a render crash, and verify `<Navbar />` stays interactive.
2. Render a `<Modal>` using `createPortal(..., document.body)` inside a parent container styled with `overflow: hidden; max-height: 100px`.
3. Add `Escape` key dismissal, `role="dialog"`, `aria-modal="true"`, and restore focus to the trigger button when the modal closes.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Place `<ErrorBoundary>` around `<BuggyWidget />` only, leaving `<Navbar />` as a sibling outside the boundary:

```jsx
function Dashboard() {
  return (
    <>
      <Navbar />
      <ErrorBoundary>
        <BuggyWidget />
      </ErrorBoundary>
    </>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Even though the parent `<div>` clips its children at `100px`, `createPortal(..., document.body)` mounts the modal DOM directly under `<body>`, so the backdrop and dialog render cleanly across the full viewport.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Store `document.activeElement` (or a `triggerRef`) before opening the modal and call `.focus()` in the `useEffect` cleanup when `isOpen` flips back to `false`:

```jsx
useEffect(() => {
  if (!isOpen) return;
  const previousFocus = document.activeElement;
  closeBtnRef.current?.focus();

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
  };
  window.addEventListener("keydown", onKeyDown);

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    previousFocus?.focus?.();
  };
}, [isOpen, onClose]);
```

</details>
