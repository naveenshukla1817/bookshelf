---
title: "11. Data Fetching, Loading & Race Conditions"
order: 11
readTime: "5 min"
level: "Intermediate"
---

# Data Fetching, Loading & Race Conditions

Why can typing fast into a search box show results for `"re"` *after* `"react"` already finished—and how does `AbortController` eliminate that race condition?

## The Mental Model: Out-of-Order Network Responses

Networks do not guarantee FIFO order. If request #1 (`?q=re`) takes 800ms and request #2 (`?q=react`) takes 150ms, request #2 resolves first, and 650ms later request #1 overwrites your screen with stale results! When fetching inside `useEffect`, every cleanup function must cancel or ignore the previous in-flight request.

## Safe Fetching with `AbortController`

Create an `AbortController` inside `useEffect`, pass `controller.signal` to `fetch`, and call `controller.abort()` in the cleanup function. Remember also that `useEffect` callbacks cannot be `async` directly (they must return either nothing or a cleanup function, never a Promise), so define an inner `async function`.

```jsx
import { useEffect, useState } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");

    async function loadUser() {
      try {
        const res = await fetch(`/api/users/${userId}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setUser(data);
        setStatus("success");
      } catch (err) {
        if (err.name === "AbortError") return; // Ignore intentional cancellation
        setStatus("error");
      }
    }

    loadUser();
    return () => controller.abort();
  }, [userId]);

  if (status === "loading") return <p>Loading profile...</p>;
  if (status === "error") return <p role="alert">Could not load user.</p>;
  return <h2>{user.name}</h2>;
}
```

## Why Production Apps Reach for TanStack Query

Hand-rolled `useEffect` fetching works for learning, but lacks caching, deduplication, background refetching, and retries. Libraries like **TanStack Query** (`useQuery`) handle race conditions, loading states, and cache invalidation declaratively in a few lines:

```jsx
// Production pattern with TanStack Query
const { data: user, isPending, isError } = useQuery({
  queryKey: ["user", userId],
  queryFn: ({ signal }) => fetch(`/api/users/${userId}`, { signal }).then((r) => r.json()),
});
```

| Concern | Manual `useEffect` | TanStack Query |
| :--- | :--- | :--- |
| Race-condition cancellation | Manual `AbortController` | Built-in via `signal` |
| Shared cache across components | None (refetches every mount) | Automatic by `queryKey` |
| Stale-while-revalidate & retries | Manual code | Out of the box |

## Watch Out: Treating `AbortError` as a User-Facing Error

When `controller.abort()` cancels a stale request, `fetch()` rejects with an `AbortError`. If your `catch` block doesn't check `if (err.name === "AbortError") return;`, Strict Mode or rapid switching will flash a fake error banner!

## Key Takeaways

- Rapid prop/query changes cause out-of-order network responses; pass `AbortController.signal` to `fetch` and abort in `useEffect` cleanup.
- Define an inner `async` function inside `useEffect` rather than making the effect callback itself `async`.
- Prefer a single `status` union (`"loading" | "error" | "success"`) over separate booleans, and reach for TanStack Query when apps need caching and deduplication.

## Related Chapters

- [useEffect & Synchronization](/book/react/10-useeffect-lifecycle)
- [Async/Await & Fetch in JavaScript](/book/javascript/07-async-await-fetch)
- [Custom Hooks](/book/react/15-custom-hooks)

## Practice

1. Build a `RepoViewer` component that fetches GitHub user info by `username` prop with `loading`, `error`, and `success` states.
2. Add `AbortController` cleanup and verify in the browser Network tab that rapid typing cancels prior requests.
3. Refactor the loading/error booleans (`isLoading`, `hasError`) into a single `status` union (`"loading" | "error" | "success"`) so impossible states (`isLoading && hasError`) cannot occur.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Fetch inside an inner `async` function keyed on `[username]` and guard `!res.ok` so HTTP 404/500 errors enter the `error` branch:

```jsx
function RepoViewer({ username }) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", data: null, error: null });

    async function load() {
      try {
        const res = await fetch(`https://api.github.com/users/${username}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setState({ status: "success", data, error: null });
      } catch (err) {
        if (err.name === "AbortError") return;
        setState({ status: "error", data: null, error: err.message });
      }
    }

    load();
    return () => controller.abort();
  }, [username]);

  if (state.status === "loading") return <p>Loading...</p>;
  if (state.status === "error") return <p role="alert">{state.error}</p>;
  return <p>{state.data.name} ({state.data.public_repos} repos)</p>;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Returning `() => controller.abort()` from `useEffect` cancels the previous request before the next `[username]` fetch starts. In Chrome DevTools Network tab, quickly changing `username` marks earlier requests as **(canceled)** with `AbortError` ignored in `catch`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Replace `{ isLoading: true, hasError: false }` with `{ status: "loading" }` (or `"error"` / `"success"`). A single finite-state `status` string makes contradictory flags (`isLoading && hasError`) structurally impossible.

</details>
