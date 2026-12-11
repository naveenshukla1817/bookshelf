---
title: "19. Typing the DOM & Events"
order: 19
readTime: "9 min"
level: "Advanced"
---

# Typing the DOM & Events

Why does `document.querySelector("#email").value` refuse to compile in TypeScript even when you know `#email` is an `<input>`—and how do you type DOM queries and events without unsafe casts?

## The Mental Model: Narrowing Generic Elements to Specific Tag APIs

The browser DOM forms an inheritance tree: `EventTarget` -> `Node` -> `Element` -> `HTMLElement` -> specific tags like `HTMLInputElement` (`.value`) or `HTMLButtonElement` (`.disabled`). Because `querySelector` returns `Element | null` by default, you must narrow both **nullability** and the **exact element subtype**.

## Generic `querySelector<T>` & `instanceof` Narrowing

`querySelector` accepts a generic parameter—or even better, verify at runtime with `instanceof`:

```typescript
// Option 1: Generic parameter (returns HTMLInputElement | null)
const emailInput = document.querySelector<HTMLInputElement>("#email");
if (emailInput) {
  console.log(emailInput.value.trim());
}

// Option 2: Safest runtime + compile-time check with instanceof
const el = document.querySelector("#submit-btn");
if (el instanceof HTMLButtonElement) {
  el.disabled = true; // Guaranteed to be a real <button> at runtime!
}
```

## Typing DOM Events (`SubmitEvent`, `KeyboardEvent`, `InputEvent`)

Browser event listeners automatically infer the event type when attached directly via `addEventListener` with literal event names:

```typescript
const form = document.querySelector<HTMLFormElement>("#login-form");
const search = document.querySelector<HTMLInputElement>("#search");

form?.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const data = new FormData(form);
  console.log(data.get("email"));
});

search?.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    search.value = "";
  }
});

// Delegated click handler: event.target is EventTarget | null!
document.addEventListener("click", (event: MouseEvent) => {
  if (event.target instanceof HTMLButtonElement) {
    console.log("Clicked button:", event.target.dataset.id);
  }
});
```

| DOM Element / Event | Specific Type | Unique Properties |
| :--- | :--- | :--- |
| `<input>` | `HTMLInputElement` | `.value`, `.checked`, `.files` |
| `<form>` | `HTMLFormElement` | `.reset()`, `new FormData(form)` |
| `<button>` | `HTMLButtonElement` | `.disabled`, `.type` |
| Keyboard listener | `KeyboardEvent` | `.key`, `.code`, `.ctrlKey` |
| Form submit | `SubmitEvent` | `.submitter`, `.preventDefault()` |

## Watch Out: `event.target` vs `event.currentTarget`

Inside a listener, `event.currentTarget` is the element you attached the listener to, whereas `event.target` is the deepest clicked child (which might be a `<span>` inside your `<button>`!). Always check `event.target instanceof Element` and use `.closest("button")` for delegated handlers.

## Practice

1. Query an `<input type="checkbox">` safely using `instanceof HTMLInputElement` and read its `.checked` boolean.
2. Attach a `"keydown"` listener to an input element that triggers a search only when `event.key === "Enter"` and `!event.shiftKey`.
3. Write a delegated click listener on a `<ul>` that uses `(event.target as Element).closest("li")` safely with an `instanceof Element` guard.
