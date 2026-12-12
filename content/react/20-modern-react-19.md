---
title: "20. Modern React 19 Features"
order: 20
readTime: "5 min"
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

## Key Takeaways

- Server Components run on the server and ship zero component JavaScript; push `"use client"` down to small interactive leaf components.
- `useActionState` pairs with `<form action={...}>` to manage pending states and returned validation results without manual `isSubmitting` boilerplate.
- `useOptimistic` provides instant UI feedback during async actions, while `use(promise)` unwraps promises inside `<Suspense>`.

## Related Chapters

- [Forms: Controlled vs Uncontrolled](/book/react/09-forms-controlled-uncontrolled)
- [Data Fetching, Loading & Race Conditions](/book/react/11-data-fetching-patterns)
- [TypeScript with React & Next.js](/book/typescript/20-typescript-react-nextjs)

## Practice

1. Build a `NewsletterForm` using `useActionState` that validates an email, disables the submit button with `isPending`, and displays returned error messages.
2. Add `useOptimistic` to a todo toggle button so checking an item updates instantly while simulating a 600ms network delay.
3. Wrap a `use(dataPromise)` consumer component inside `<Suspense fallback={<p>Loading...</p>}>` and observe streaming suspension.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Return `{ error, ok }` from the action function and bind `formAction` and `isPending` from `useActionState`:

```jsx
"use client";
import { useActionState } from "react";

async function subscribe(_prev, formData) {
  const email = formData.get("email")?.toString().trim() ?? "";
  if (!email.includes("@")) return { error: "Valid email required.", ok: false };
  await new Promise((r) => setTimeout(r, 400));
  return { error: null, ok: true };
}

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribe, { error: null, ok: false });
  return (
    <form action={formAction}>
      <input name="email" type="email" />
      <button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Join"}</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.ok && <p>Subscribed!</p>}
    </form>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Call `addOptimistic(!todo.done)` inside the form action before `await toggleTodoAction(todo.id)` so the checkbox flips immediately while the 600ms request runs, and automatically reconciles once settled.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Create the promise outside the child component (e.g., in a Server Component or parent), pass it as a prop, and read it with `use(dataPromise)` inside `<Suspense fallback={<p>Loading...</p>}>` so React shows the fallback until the promise resolves.

</details>
