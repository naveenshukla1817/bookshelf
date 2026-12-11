---
title: "19. Error Boundaries, Portals & Modals"
order: 19
readTime: "9 min"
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

## Watch Out: Expecting Error Boundaries to Catch Click Handler Errors

Error Boundaries only catch errors thrown **during rendering, constructors, or lifecycle methods**. An unhandled `throw` inside `onClick` or an `async` callback will *not* trigger `getDerivedStateFromError`—always wrap async/event logic in `try/catch` and store error state normally.

## Practice

1. Wrap a `<BuggyWidget />` inside `<ErrorBoundary>` alongside a healthy `<Navbar />`, trigger a render crash, and verify `<Navbar />` stays interactive.
2. Render a `<Modal>` using `createPortal(..., document.body)` inside a parent container styled with `overflow: hidden; max-height: 100px`.
3. Add `Escape` key dismissal, `role="dialog"`, `aria-modal="true"`, and restore focus to the trigger button when the modal closes.
