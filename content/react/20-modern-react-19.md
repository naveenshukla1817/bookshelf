---
title: "20. Modern React 19 Features"
order: 20
readTime: "10 min"
level: "Advanced"
---

# Modern React 19 Features

Why ship 40KB of markdown-parsing JavaScript to every user's phone when a Server Component can run it once on the server—and how do React 19's `useActionState`, `useOptimistic`, and `use()` erase manual loading boilerplate?

## The Mental Model: Server-First Rendering + Native Async Transitions

Modern React (especially in frameworks like Next.js) splits components into two worlds:
- **Server Components** (default in Next.js App Router): run *only* on the server, read databases or files directly, and ship **zero component JS** to the browser.
- **Client Components** (`"use client"` at the top of the file): hydrate in the browser whenever you need interactivity (`useState`, `useEffect`, `onClick`).

Meanwhile, React 19 upgrades client interactivity with **Actions**—async form handlers that automatically manage `isPending` states and optimistic UI updates.

| Component Type | Can `await db.query()`? | Can use `useState` / `onClick`? | Ships JS to Browser? |
| :--- | :--- | :--- | :--- |
| Server Component (default) | Yes | No | No |
| Client Component (`"use client"`) | No | Yes | Yes |

## Form Actions with `useActionState`

Instead of manually juggling `isSubmitting`, `error`, and `e.preventDefault()`, pass an async action directly to `<form action={formAction}>` via `useActionState`.

```jsx
"use client";
import { useActionState } from "react";

async function submitComment(prevState, formData) {
  const text = formData.get("comment")?.toString().trim();
  if (!text) return { error: "Comment cannot be empty." };
  await fetch("/api/comments", { method: "POST", body: JSON.stringify({ text }) });
  return { error: null, saved: text };
}

export function CommentBox() {
  const [state, formAction, isPending] = useActionState(submitComment, { error: null });

  return (
    <form action={formAction}>
      <input name="comment" placeholder="Write a comment..." />
      <button type="submit" disabled={isPending}>
        {isPending ? "Posting..." : "Post"}
      </button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

## Instant UI with `useOptimistic` & Reading Promises with `use()`

`useOptimistic` shows an instant optimistic update while the server request is in flight, then automatically reconciles (or rolls back on failure) when the Action settles. And the new **`use(resource)`** API can read Promises (paired with `<Suspense>`) or Context—even **conditionally** inside `if` blocks!

```jsx
"use client";
import { use, useOptimistic } from "react";

function LikeButton({ likes, toggleLikeAction }) {
  const [optimisticLikes, addOptimistic] = useOptimistic(
    likes,
    (current, delta) => current + delta
  );

  return (
    <form action={async () => { addOptimistic(1); await toggleLikeAction(); }}>
      <button type="submit">Likes: {optimisticLikes}</button>
    </form>
  );
}

// `use()` unwraps a Promise passed from a Server Component inside <Suspense>
function CommentsList({ commentsPromise }) {
  const comments = use(commentsPromise);
  return <ul>{comments.map((c) => <li key={c.id}>{c.text}</li>)}</ul>;
}
```

## Watch Out: Putting `"use client"` at the Root of Your App

Marking your top-level `Layout` or `Page` with `"use client"` turns every imported child below it into client JavaScript too! Keep `"use client"` pushed down to the smallest interactive leaf components (like `<LikeButton />` or `<CommentBox />`) so Server Components stay zero-bundle.

## Practice

1. Build a `NewsletterForm` using `useActionState` that validates an email, disables the submit button with `isPending`, and displays returned error messages.
2. Add `useOptimistic` to a todo toggle button so checking an item updates instantly while simulating a 600ms network delay.
3. Wrap a `use(dataPromise)` consumer component inside `<Suspense fallback={<p>Loading...</p>}>` and observe streaming suspension.
