---
title: "05. Event Handling & Synthetic Events"
order: 5
readTime: "5 min"
level: "Beginner"
---

# Event Handling & Synthetic Events

Why does `onClick={handleDelete(id)}` delete your items before you even click—and what is the `e` object React hands to your handler?

## The Mental Model: Pass the Recipe, Don't Cook It During Render

An event prop like `onClick` expects a **function reference** to call *later* when the user clicks. Writing `onClick={handleDelete(id)}` calls `handleDelete` immediately *during render* and passes its return value (`undefined`) to `onClick`. To pass arguments safely, wrap the call in an arrow function: `onClick={() => handleDelete(id)}`.

React wraps the browser's native event in a **SyntheticEvent** (`e`) so properties like `e.target`, `e.preventDefault()`, and `e.stopPropagation()` behave consistently across browsers.

## Common Event Handlers: `onClick`, `onChange`, and `onSubmit`

```jsx
function SearchBar({ onSearch }) {
  function handleSubmit(e) {
    e.preventDefault(); // Prevent full-page browser reload on form submit
    const query = e.currentTarget.elements.query.value;
    onSearch(query);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="query"
        type="search"
        onChange={(e) => console.log("Typing:", e.target.value)}
        placeholder="Search docs..."
      />
      <button type="submit">Search</button>
    </form>
  );
}
```

| Event Prop | Typical Element | Common Pitfall |
| :--- | :--- | :--- |
| `onClick` | `<button>` | Invoking `fn()` instead of `fn` or `() => fn()` |
| `onChange` | `<input>`, `<select>` | Fires on every keystroke in React (unlike DOM `change`) |
| `onSubmit` | `<form>` | Forgetting `e.preventDefault()` triggers page reload |

## Stopping Event Bubbling & Naming Conventions

Events bubble up through parent JSX elements just like in the DOM. Call `e.stopPropagation()` when a child button inside a clickable card shouldn't trigger the card's own `onClick`.

```jsx
function ProjectCard({ project, onOpen, onBookmark }) {
  return (
    <article onClick={() => onOpen(project.id)} className="card">
      <h3>{project.name}</h3>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation(); // Don't open card when clicking Bookmark
          onBookmark(project.id);
        }}
      >
        Bookmark
      </button>
    </article>
  );
}
```

By convention, name internal handler functions `handle*` (`handleClick`) and callback props passed from parents `on*` (`onSelect`).

## Watch Out: Calling `setState` Inline Without an Arrow Wrapper

Writing `<button onClick={setOpen(true)}>` executes `setOpen(true)` during render, which triggers another render, which calls `setOpen(true)` again—causing React's infamous *"Too many re-renders"* crash. Always write `onClick={() => setOpen(true)}`.

## Key Takeaways

- Pass function references (`onClick={handleClick}`) or arrow wrappers (`onClick={() => fn(id)}`)—never invoke handlers directly during render.
- React passes a cross-browser `SyntheticEvent` (`e`), where `e.preventDefault()` stops form page reloads and `e.stopPropagation()` halts bubbling.
- Name internal handlers `handle*` and callback props `on*` for clear, predictable component boundaries.

## Related Chapters

- [State Fundamentals & Snapshots](/book/react/06-usestate-snapshots)
- [Forms: Controlled vs Uncontrolled](/book/react/09-forms-controlled-uncontrolled)
- [DOM & Events in JavaScript](/book/javascript/04-dom-events)

## Practice

1. Build a `ColorPicker` with three buttons that pass `"red"`, `"green"`, and `"blue"` into a single `handleSelect(color)` handler without calling it during render.
2. Create a `<form onSubmit={...}>` that prevents the default reload and logs the submitted input value.
3. Nest a `"Delete"` button inside a clickable `<li>` row and use `e.stopPropagation()` so deleting doesn't trigger row selection.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Wrap each `handleSelect(color)` call in an arrow function so it only executes when clicked:

```jsx
function ColorPicker({ onChange }) {
  function handleSelect(color) {
    onChange(color);
  }

  return (
    <div>
      {["red", "green", "blue"].map((color) => (
        <button key={color} type="button" onClick={() => handleSelect(color)}>
          {color}
        </button>
      ))}
    </div>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Call `e.preventDefault()` at the top of `handleSubmit` and read the named input via `e.currentTarget.elements`:

```jsx
function QuickNoteForm() {
  function handleSubmit(e) {
    e.preventDefault();
    console.log(e.currentTarget.elements.note.value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="note" placeholder="Enter note..." />
      <button type="submit">Save</button>
    </form>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Call `e.stopPropagation()` inside the inner button's `onClick` so the click event does not bubble up to the parent `<li>`:

```jsx
<li onClick={() => onSelect(item.id)}>
  <span>{item.name}</span>
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onDelete(item.id);
    }}
  >
    Delete
  </button>
</li>
```

</details>
