---
title: "11. Data Fetching, Loading & Race Conditions"
order: 11
readTime: "9 min"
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

## Practice

1. Build a `RepoViewer` component that fetches GitHub user info by `username` prop with `loading`, `error`, and `success` states.
2. Add `AbortController` cleanup and verify in the browser Network tab that rapid typing cancels prior requests.
3. Refactor the loading/error booleans (`isLoading`, `hasError`) into a single `status` union (`"loading" | "error" | "success"`) so impossible states (`isLoading && hasError`) cannot occur.
