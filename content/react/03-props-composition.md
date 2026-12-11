---
title: "03. Props & Component Composition"
order: 3
readTime: "8 min"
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

## Watch Out: Mutating Props or Spreading Unknown Props onto DOM Nodes

Never modify an object or array inside `props` (`props.items.push(...)`), because props belong to the parent. Also avoid blindly spreading `{...props}` onto a `<div>` when custom props like `isActive` are included—React warns about unknown DOM attributes. Destructure custom props first and spread only `...rest`.

## Practice

1. Build a reusable `<Card title="..." footer={<button>Save</button>}>...</Card>` component using both `title`, `footer`, and `children`.
2. Refactor a 3-level nested component chain (`App -> Layout -> Nav -> Avatar`) so `Layout` and `Nav` take `children` instead of `user`.
3. Create a `<Button variant="primary" {...rest}>` wrapper that defaults `type="button"` unless overridden.
