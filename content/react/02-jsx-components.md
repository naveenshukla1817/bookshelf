---
title: "02. JSX & Component Fundamentals"
order: 2
readTime: "7 min"
level: "Beginner"
---

# JSX & Component Fundamentals

Why does JSX look like HTML inside JavaScript—and why does returning two sibling tags without a wrapper refuse to compile?

## The Mental Model: Syntax Sugar for Function Calls

JSX is not HTML, and browsers cannot execute it directly. Build tools like Vite (using Babel or SWC) compile every JSX tag into a JavaScript function call (`jsx(...)`) that returns a plain object describing the element. Because an expression in JavaScript can only return **one** value, a component must return a single root element—or wrap siblings in a **Fragment** (`<>...</>`).

```jsx
// What you write in JSX:
const card = <h2 className="title">Welcome, {userName}</h2>;

// What the compiler roughly emits:
// jsx("h2", { className: "title", children: ["Welcome, ", userName] });
```

## JSX Rules: `className`, `htmlFor`, and `{}` Expressions

Because JSX compiles to JavaScript, reserved JS keywords like `class` and `for` cannot be used as attribute names, and all tags must be explicitly closed (`<img />`, `<input />`). Inside curly braces `{}`, you can embed any JavaScript **expression** (values, function calls, ternaries), but never statements (`if`, `for`, `switch`).

| HTML Attribute | JSX Equivalent | Why |
| :--- | :--- | :--- |
| `class="btn"` | `className="btn"` | `class` is a JS keyword |
| `for="email"` | `htmlFor="email"` | `for` is a JS loop keyword |
| `tabindex="0"` | `tabIndex={0}` | DOM properties are camelCase |
| `<br>` | `<br />` | Every tag must self-close |

```jsx
function ProfileHeader({ name, streak }) {
  const greeting = streak >= 5 ? "On fire!" : "Keep going!";

  // Fragment <>...</> groups siblings without adding an extra <div> to the DOM
  return (
    <>
      <label htmlFor="bio" className="sr-only">Bio</label>
      <h2>{name.toUpperCase()}</h2>
      <p>{greeting} ({streak} day streak)</p>
    </>
  );
}
```

## Component Purity: Same Inputs, Same JSX

React assumes components are **pure functions** during render: given the same props and state, a component should return the same JSX without modifying external variables or triggering network calls during rendering.

```jsx
// Impure: mutating an external counter during render causes unpredictable bugs
let renderCount = 0;
function BadBanner() {
  renderCount += 1; // Breaks under Strict Mode double-rendering!
  return <p>Rendered {renderCount} times</p>;
}
```

## Watch Out: Putting Statements Inside `{}`

Writing `{if (isAdmin) { return <Badge />; }}` inside JSX throws a syntax error because `if` is a statement, not an expression. Use a ternary (`isAdmin ? <Badge /> : null`) or compute the JSX in a variable before the `return`.

## Practice

1. Create a `BookCard` component that accepts `title`, `author`, and `pages` and renders them inside a Fragment `<>...</>`.
2. Add an accessible `<label htmlFor="note">` paired with a self-closing `<input id="note" />` using `className`.
3. Format a price inside `{}` using `(priceCents / 100).toFixed(2)` and a ternary displaying `"Free"` when `priceCents === 0`.
