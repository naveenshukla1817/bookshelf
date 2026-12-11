---
title: "26. Capstone: Interactive Bookshelf & Todo App"
order: 26
readTime: "14 min"
level: "Advanced"
---

# Capstone: Interactive Bookshelf & Todo App

How do HTML structure, CSS layout, `fetch()`, `localStorage`, event delegation, and ES Modules come together into one clean, resilient, zero-framework web application?

## The Mental Model: Unidirectional State → Render Cycle

Instead of scattering manual DOM edits across ten click handlers, treat a single JavaScript `state` object as your **source of truth**. Every user action or `fetch()` response updates `state`, persists to `localStorage`, and calls `render()`—making UI bugs almost impossible.

## Project Architecture (ES Modules)

Split responsibilities cleanly across three files:

```text
capstone-app/
├── index.html
├── styles.css
├── storage.js   (localStorage read/write with try/catch)
└── app.js       (state, fetch starter books, event delegation, render)
```

```html
<!-- index.html -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bookshelf & Study Todos</title>
    <link rel="stylesheet" href="styles.css" />
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <main class="shell">
      <h1>My Study Shelf</h1>
      <form id="todo-form">
        <input id="todo-input" type="text" placeholder="Add reading task..." required />
        <button type="submit">Add</button>
      </form>
      <ul id="todo-list"></ul>
      <section id="book-shelf" aria-live="polite"></section>
    </main>
  </body>
</html>
```

## Persistence Module (`storage.js`)

Guard `localStorage` against malformed JSON or private-mode quota errors:

```javascript
// storage.js
const KEY = "codeshelf.todos.v1";

export function loadTodos() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos) {
  localStorage.setItem(KEY, JSON.stringify(todos));
}
```

## Main Controller (`app.js`)

Combine safe DOM creation (`createElement` + `textContent`), delegated click events, `fetch()` with `AbortSignal.timeout()`, and state persistence:

```javascript
// app.js
import { loadTodos, saveTodos } from "./storage.js";

let todos = loadTodos();
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const shelf = document.querySelector("#book-shelf");

function renderTodos() {
  const items = todos.map((todo) => {
    const li = document.createElement("li");
    li.dataset.id = todo.id;
    li.className = todo.done ? "done" : "";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.action = "toggle";
    toggle.textContent = todo.text;

    const del = document.createElement("button");
    del.type = "button";
    del.dataset.action = "delete";
    del.textContent = "×";

    li.append(toggle, del);
    return li;
  });
  list.replaceChildren(...items);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos = [...todos, { id: crypto.randomUUID(), text, done: false }];
  saveTodos(todos);
  input.value = "";
  renderTodos();
});

list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.closest("li").dataset.id;
  if (btn.dataset.action === "toggle") {
    todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  } else if (btn.dataset.action === "delete") {
    todos = todos.filter((t) => t.id !== id);
  }
  saveTodos(todos);
  renderTodos();
});

async function loadRecommendedBooks() {
  shelf.textContent = "Loading shelf...";
  try {
    const res = await fetch("https://openlibrary.org/subjects/javascript.json?limit=4", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { works } = await res.json();
    shelf.replaceChildren(
      ...works.map((b) => {
        const card = document.createElement("p");
        card.textContent = `📘 ${b.title}`;
        return card;
      })
    );
  } catch {
    shelf.textContent = "Offline mode: could not load remote books.";
  }
}

renderTodos();
loadRecommendedBooks();
```

## Watch Out: Mixing `innerHTML` with User Todo Text

If you built `<li>${todo.text}</li>` with `innerHTML`, typing `<img src=x onerror=alert(1)>` into your own todo box executes arbitrary JavaScript! Always render user-entered strings with `textContent` and `createElement`.

## Practice

1. Add a filter bar (`All` / `Active` / `Completed`) backed by `URLSearchParams` (`?filter=active`) so refreshing preserves the active filter.
2. Add a live search `<input>` debounced by 250ms to filter recommended books by title.
3. Add an `aria-live` status banner showing `"3 of 5 tasks completed"` that updates automatically after every `renderTodos()`.
