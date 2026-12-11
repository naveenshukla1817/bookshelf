---
title: "10. DOM & Events"
order: 10
readTime: "11 min"
level: "Intermediate"
---

# DOM & Events

Why can attaching 500 `click` listeners to 500 list items slow down a page and fail for newly added items—and how does putting **one** listener on the parent solve both problems cleanly?

## The Mental Model: Events Bubble Upward Like Bubbles in Water

When you click a `<button>` inside a `<li>` inside a `<ul>`, the click event **bubbles** up from the target element to every ancestor. That lets you attach a single listener on `<ul>` (**event delegation**) and inspect `event.target.closest(...)`.

## Querying & Updating Safely

```javascript
const heading = document.querySelector("h1");
const saveBtn = document.getElementById("save-btn");

heading.textContent = "Interactive DOM";  // safe against HTML/XSS injection!
heading.classList.add("highlight");
saveBtn.setAttribute("aria-pressed", "true");
```

## Event Delegation in Action

```javascript
const list = document.querySelector("#todo-list");

list.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item || !list.contains(item)) return;

  item.classList.toggle("done");
});
```

Notice `event.target.closest("li")` works even if the user clicks a `<span>` or icon *inside* the `<li>`!

## Forms & `FormData`

```javascript
const form = document.querySelector("#signup-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();  // stop browser full-page reload
  const data = Object.fromEntries(new FormData(form));
  console.log("Submitted:", data);
  form.reset();
});
```

## Watch Out: `innerHTML` With Untrusted Strings

Never write `card.innerHTML = userText`! If `userText` contains `<img src=x onerror=alert(1)>`, it executes attacker JavaScript (**XSS**). Use `textContent` or `document.createElement` for dynamic text.

## Practice

1. Build a todo input + list where new items added dynamically can be clicked to toggle `.done` via single-parent event delegation.
2. Add a keyboard shortcut listener (`Escape`) that closes an open modal or clears a search input.
3. Intercept a form's `submit` event, extract all values using `new FormData(form)`, and display a confirmation message safely with `textContent`.
