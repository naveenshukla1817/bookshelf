---
title: "21. Testing React Components"
order: 21
readTime: "4 min"
level: "Advanced"
---

# Testing React Components

Why do tests that assert on `component.state` or CSS class names break on every harmless refactor—while tests built with React Testing Library survive years of UI redesigns?

## The Mental Model: Test What Users See and Do, Not Implementation Details

A user doesn't know whether your component uses `useState` or `useReducer`, or whether a button is wrapped in two `<div>`s or one. With **Vitest** and **React Testing Library (RTL)**, you render real DOM nodes, locate elements the way a user or screen reader finds them (`getByRole`, `getByLabelText`), simulate real interactions with **`userEvent`**, and assert on visible output.

## Query Priority & Testing User Flows

Always prefer accessibility-first queries (`getByRole`) over `getByTestId`—if `getByRole("button", { name: /save/i })` can't find your button, a screen-reader user probably can't either!

```jsx
// Counter.jsx
import { useState } from "react";

export function Counter({ initial = 0 }) {
  const [count, setCount] = useState(initial);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
    </div>
  );
}
```

```jsx
// Counter.test.jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Counter } from "./Counter";

describe("Counter", () => {
  it("increments visible count when user clicks Increment", async () => {
    const user = userEvent.setup();
    render(<Counter initial={2} />);

    expect(screen.getByText("Count: 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /increment/i }));
    expect(screen.getByText("Count: 3")).toBeInTheDocument();
  });
});
```

| RTL Query | Throws if Missing? | Async Wait? | Best Used For |
| :--- | :--- | :--- | :--- |
| `getByRole` / `getByText` | Yes | No | Elements expected immediately |
| `queryByText` | **No** (returns `null`) | No | Asserting something is **not** rendered (`expect(...).toBeNull()`) |
| `findByText` | Yes (after timeout) | **Yes** | Elements appearing after async `fetch` |

## Mocking Network Requests Without Fragile Internals

For components that fetch data, avoid mocking `useEffect` or internal hooks. Mock at the boundary (`vi.spyOn(globalThis, "fetch")` or **MSW — Mock Service Worker**) and use `await screen.findByText(...)` to wait for the resolved UI.

## Watch Out: Using `fireEvent` Instead of `userEvent` or `getBy` for Absence Checks

`fireEvent.click` dispatches a single synthetic click, skipping hover, focus, and keyboard events that `userEvent.click` simulates faithfully. Also remember: `expect(screen.getByText("Error")).not.toBeInTheDocument()` throws *before* `expect` runs when `"Error"` is absent—use `queryByText("Error")` instead!

## Key Takeaways

- Test user-visible behavior and accessibility roles (`getByRole`, `getByLabelText`) rather than internal hook state or CSS class names.
- Use `userEvent` over `fireEvent` to simulate realistic pointer, focus, and keyboard sequences.
- Use `getBy*` for elements expected now, `queryBy*` to assert absence (`toBeNull()`), and `await findBy*` for async updates.

## Related Chapters

- [Event Handling & Synthetic Events](/book/react/05-events-handlers)
- [Data Fetching, Loading & Race Conditions](/book/react/11-data-fetching-patterns)
- [Capstone: Interactive Study Tracker App](/book/react/22-capstone-study-dashboard)

## Practice

1. Write a Vitest + RTL test for a `<LoginForm>` that types an email and password with `userEvent.type()`, submits, and asserts an error message appears when the email is invalid.
2. Assert that an `"Admin Panel"` heading is hidden for regular users using `expect(screen.queryByRole("heading", { name: /admin/i })).toBeNull()`.
3. Test an async `<UserCard />` component by mocking `fetch` and awaiting `await screen.findByText("Ada Lovelace")`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Initialize `const user = userEvent.setup()`, type into labeled fields, click submit, and assert on the `role="alert"` error message:

```jsx
it("shows validation error on invalid email", async () => {
  const user = userEvent.setup();
  render(<LoginForm />);

  await user.type(screen.getByLabelText(/email/i), "invalid-email");
  await user.type(screen.getByLabelText(/password/i), "secret123");
  await user.click(screen.getByRole("button", { name: /log in/i }));

  expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i);
});
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`queryByRole` returns `null` instead of throwing when no matching heading exists in the DOM:

```jsx
render(<Dashboard user={{ role: "member" }} />);
expect(screen.queryByRole("heading", { name: /admin panel/i })).toBeNull();
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Spy on `globalThis.fetch`, return a resolved mock Response, and wait for the rendered name with `findByText`:

```jsx
vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
  ok: true,
  json: async () => ({ name: "Ada Lovelace" }),
});

render(<UserCard userId={1} />);
expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
```

</details>
