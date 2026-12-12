---
title: "19. Typing the DOM & Events"
order: 19
readTime: "4 min"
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

## Key Takeaways

- Narrow `querySelector` results for both nullability and specific element subtypes (`HTMLInputElement`, `HTMLButtonElement`) using generics or `instanceof`.
- Browser `addEventListener` infers specific event types (`SubmitEvent`, `KeyboardEvent`, `MouseEvent`) automatically from literal event names.
- In delegated event handlers, narrow `event.target` with `instanceof Element` and use `.closest(...)` rather than assuming the target is the direct element.

## Related Chapters

- [06. Type Narrowing & Discriminated Unions](/book/typescript/06-narrowing-type-guards)
- [10. Type Assertions & satisfies](/book/typescript/10-assertions-satisfies)
- [20. TypeScript with React & Next.js](/book/typescript/20-typescript-react-nextjs)
- [05. Events & Synthetic Handlers (React)](/book/react/05-events-handlers)

## Practice

1. Query an `<input type="checkbox">` safely using `instanceof HTMLInputElement` and read its `.checked` boolean.
2. Attach a `"keydown"` listener to an input element that triggers a search only when `event.key === "Enter"` and `!event.shiftKey`.
3. Write a delegated click listener on a `<ul>` that uses `(event.target as Element).closest("li")` safely with an `instanceof Element` guard.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
const cb = document.querySelector("#agree");
if (cb instanceof HTMLInputElement && cb.type === "checkbox") {
  console.log("Agreed:", cb.checked);
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
const input = document.querySelector<HTMLInputElement>("#search");
input?.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    console.log("Searching:", input.value);
  }
});
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
const list = document.querySelector("ul");
list?.addEventListener("click", (event: MouseEvent) => {
  if (!(event.target instanceof Element)) return;
  const item = event.target.closest("li");
  if (item) {
    console.log("Clicked item:", item.textContent);
  }
});
```

</details>
