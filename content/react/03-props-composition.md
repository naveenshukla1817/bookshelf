---
title: "03. Props & Component Composition"
order: 3
readTime: "5 min"
level: "Beginner"
---

# Props & Component Composition

Why can passing a single user object down four nested components turn refactoring into a nightmare—and how does component composition erase prop drilling?

## The Mental Model: Read-Only Function Arguments & Slots

**Props** are to components what arguments are to functions: a component receives a single `props` object from its parent and must treat it as **read-only** (never reassign `props.title = ...`). Even better, components can accept other JSX elements via the special `children` prop or named element props—turning rigid wrappers into flexible **slots**, just like HTML containers.

## Passing Props, Destructuring & Defaults

Destructure props directly in the parameter list and provide default values using standard JavaScript assignment.

```jsx
function AlertBanner({ variant = "info", title, onDismiss }) {
  return (
    <div className={`alert alert-${variant}`} role="alert">
      <strong>{title}</strong>
      {onDismiss && <button onClick={onDismiss}>Dismiss</button>}
    </div>
  );
}

// Usage: strings use quotes, numbers/booleans/functions use {}
<AlertBanner variant="warning" title="Disk 90% full" onDismiss={() => close()} />
```

## `children` & Slot Composition to Beat Prop Drilling

Suppose `<Dashboard>` renders `<Sidebar>` which renders `<UserCard user={user} />`, even though `<Sidebar>` itself never uses `user`. Instead of threading `user` through intermediate layers (**prop drilling**), compose `<UserCard />` at the top and pass it into `<Sidebar>` as `children` or a named slot.

```jsx
// Layout doesn't need to know anything about `user` or `stats`!
function PageShell({ sidebar, children }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

export default function Dashboard({ user }) {
  return (
    <PageShell sidebar={<UserCard user={user} />}>
      <h1>Welcome back, {user.name}</h1>
    </PageShell>
  );
}
```

| Pattern | When to Use | Benefit |
| :--- | :--- | :--- |
| `children` prop | Generic cards, modals, layouts | Parent controls inner JSX |
| Named slot props (`header`, `footer`) | Multi-zone shells | Explicit placement without drilling |
| Spread props (`{...rest}`) | Wrapping native `<button>`/`<input>` | Forwards standard HTML attributes |

```diagram
{
  "type": "tree",
  "title": "Component Tree & Unidirectional Props Flow",
  "caption": "Dashboard passes <UserCard user={user} /> directly into PageShell's sidebar slot, keeping PageShell decoupled from user data.",
  "nodes": [
    { "id": "app", "label": "<Dashboard />", "sub": "owns user", "x": 280, "y": 38, "tone": "amber" },
    { "id": "shell", "label": "<PageShell>", "sub": "layout + slots", "x": 160, "y": 122, "tone": "accent" },
    { "id": "card", "label": "<UserCard />", "sub": "reads user", "x": 400, "y": 122, "tone": "emerald" },
    { "id": "aside", "label": "<aside>", "sub": "sidebar slot", "x": 95, "y": 208, "tone": "default" },
    { "id": "main", "label": "<main>", "sub": "children slot", "x": 225, "y": 208, "tone": "default" }
  ],
  "edges": [
    { "from": "app", "to": "shell", "label": "slot", "directed": true, "tone": "accent" },
    { "from": "app", "to": "card", "label": "props", "directed": true, "tone": "amber" },
    { "from": "shell", "to": "aside", "directed": true },
    { "from": "shell", "to": "main", "directed": true }
  ],
  "badges": [
    { "label": "Top-down only", "x": 405, "y": 204, "tone": "emerald" }
  ]
}
```

## Watch Out: Mutating Props or Spreading Unknown Props onto DOM Nodes

Never modify an object or array inside `props` (`props.items.push(...)`), because props belong to the parent. Also avoid blindly spreading `{...props}` onto a `<div>` when custom props like `isActive` are included—React warns about unknown DOM attributes. Destructure custom props first and spread only `...rest`.

## Key Takeaways

- Props flow strictly top-down from parent to child and must be treated as immutable read-only inputs.
- Destructuring with default values makes component APIs self-documenting and resilient to omitted optional props.
- Passing JSX via `children` and named slot props eliminates intermediate prop drilling without needing global state.

## Related Chapters

- [JSX & Component Fundamentals](/book/react/02-jsx-components)
- [Derived State & Lifting State Up](/book/react/08-derived-state-lifting)
- [Context API & Avoiding Prop Drilling](/book/react/14-context-api)

## Practice

1. Build a reusable `<Card title="..." footer={<button>Save</button>}>...</Card>` component using both `title`, `footer`, and `children`.
2. Refactor a 3-level nested component chain (`App -> Layout -> Nav -> Avatar`) so `Layout` and `Nav` take `children` instead of `user`.
3. Create a `<Button variant="primary" {...rest}>` wrapper that defaults `type="button"` unless overridden.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Named props like `footer` let the caller inject arbitrary JSX into a specific slot alongside `children`:

```jsx
function Card({ title, footer, children }) {
  return (
    <section className="card">
      <header><h2>{title}</h2></header>
      <div className="card-body">{children}</div>
      {footer && <footer className="card-footer">{footer}</footer>}
    </section>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Compose `<Avatar user={user} />` inside `App` and pass it through `Layout` and `Nav` as `children`:

```jsx
function Layout({ children }) {
  return <div className="shell">{children}</div>;
}

function Nav({ children }) {
  return <nav className="top-nav">{children}</nav>;
}

export default function App({ user }) {
  return (
    <Layout>
      <Nav>
        <Avatar user={user} />
      </Nav>
    </Layout>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Destructure `variant` and `type = "button"` before spreading `...rest` so `variant` never leaks onto the `<button>` DOM node and callers can still pass `type="submit"`:

```jsx
function Button({ variant = "primary", type = "button", children, ...rest }) {
  return (
    <button type={type} className={`btn btn-${variant}`} {...rest}>
      {children}
    </button>
  );
}
```

</details>
