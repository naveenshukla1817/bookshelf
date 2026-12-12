---
title: "10. DOM & Events"
order: 10
readTime: "4 min"
level: "Intermediate"
---

# DOM & Events

Why can attaching 500 `click` listeners to 500 list items slow down a page and fail for newly added items—and how does putting **one** listener on the parent solve both problems cleanly?

## The Mental Model: Events Bubble Upward Like Bubbles in Water

When you click a `<button>` inside a `<li>` inside a `<ul>`, the click event **bubbles** up from the target element to every ancestor. That lets you attach a single listener on `<ul>` (**event delegation**) and inspect `event.target.closest(...)`.

```diagram
{
  "type": "tree",
  "title": "DOM Capturing & Bubbling Event Tree",
  "caption": "Click events travel down in the capture phase, hit the target element, then bubble back up to delegated ancestor listeners like ul#todo-list.",
  "nodes": [
    { "id": "doc", "label": "document", "x": 250, "y": 36, "tone": "default" },
    { "id": "ul", "label": "ul#todo-list", "x": 180, "y": 126, "tone": "accent" },
    { "id": "aside", "label": "aside", "x": 340, "y": 126, "tone": "default" },
    { "id": "li", "label": "li.item", "x": 130, "y": 216, "tone": "amber" },
    { "id": "btn", "label": "button", "x": 180, "y": 306, "tone": "emerald" }
  ],
  "edges": [
    { "from": "doc", "to": "ul", "directed": true, "label": "cap", "tone": "default" },
    { "from": "doc", "to": "aside", "directed": false, "tone": "default" },
    { "from": "ul", "to": "li", "directed": true, "label": "cap", "tone": "default" },
    { "from": "li", "to": "btn", "directed": true, "label": "hit", "tone": "accent" },
    { "from": "btn", "to": "ul", "directed": true, "label": "bub", "tone": "amber" }
  ],
  "badges": [
    { "label": "1. Capture down", "x": 425, "y": 36, "tone": "default" },
    { "label": "3. Bubble & Delegate", "x": 425, "y": 126, "tone": "accent" },
    { "label": "li.closest('li')", "x": 340, "y": 216, "tone": "amber" },
    { "label": "2. Target phase", "x": 425, "y": 306, "tone": "emerald" }
  ]
}
```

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

## Key Takeaways

- **Event delegation** attaches one listener to a stable parent (`<ul>`) and uses `event.target.closest(...)` so dynamically added children work automatically.
- Intercept form submissions with `event.preventDefault()` and read named inputs cleanly via `new FormData(form)`.
- Always insert user-supplied text with `.textContent` (never `.innerHTML`) to prevent Cross-Site Scripting (XSS).

## Related Chapters

- [DOM Manipulation Deep Dive](/book/javascript/dom-manipulation-deep)
- [HTML Forms](/book/html/04-forms)
- [React Events & Handlers](/book/react/05-events-handlers)

## Practice

1. Build a todo input + list where new items added dynamically can be clicked to toggle `.done` via single-parent event delegation.
2. Add a keyboard shortcut listener (`Escape`) that closes an open modal or clears a search input.
3. Intercept a form's `submit` event, extract all values using `new FormData(form)`, and display a confirmation message safely with `textContent`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const list = document.querySelector("#todo-list");
const input = document.querySelector("#todo-input");

function addTodo(text) {
  const li = document.createElement("li");
  li.textContent = text;
  list.append(li);
}

list.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li || !list.contains(li)) return;
  li.classList.toggle("done");
});
```

Because the click bubbles up to `#todo-list`, items added later via `addTodo()` work with zero extra listeners.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const searchInput = document.querySelector("#search");
const modal = document.querySelector("#modal");

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!modal.hidden) {
    modal.hidden = true;
  } else {
    searchInput.value = "";
  }
});
```

Checking `event.key === "Escape"` avoids deprecated `keyCode` values.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const form = document.querySelector("#contact-form");
const status = document.querySelector("#status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  status.textContent = `Thanks, ${data.name || "reader"}! Saved safely.`;
  form.reset();
});
```

Using `status.textContent` ensures characters like `<script>` in `data.name` are rendered as literal text.

</details>
