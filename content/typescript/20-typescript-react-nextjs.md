---
title: "20. TypeScript with React & Next.js"
order: 20
readTime: "5 min"
level: "Advanced"
---

# TypeScript with React & Next.js

How do you type React `children`, `useRef`, and event handlers cleanly—and why do Next.js App Router `params` arrive as a `Promise` in modern versions?

## The Mental Model: Typed Components as Pure Contracts

In React with TypeScript (`.tsx`), a component is just a function whose parameter object is a typed `Props` interface and whose return value is JSX. Typing hooks (`useState`, `useRef`) and Next.js route props catches broken links, missing props, and null-ref bugs right inside your editor.

## Typing Props, `ReactNode`, `useState`, and `useRef`

Avoid legacy `React.FC` boilerplate—type component props directly and use `React.ReactNode` for `children`:

```tsx
import { useState, useRef, type ReactNode, type FormEvent } from "react";

interface CardProps {
  title: string;
  children: ReactNode; // Accepts JSX, strings, numbers, arrays, null
  onSave?: (query: string) => void;
}

export function SearchCard({ title, children, onSave }: CardProps) {
  // Explicit generic needed when initial state is null or a union
  const [query, setQuery] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSave?.(query);
    inputRef.current?.focus();
  }

  return (
    <section>
      <h2>{title}</h2>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      {children}
    </section>
  );
}
```

## Next.js App Router: Async `Promise<Params>` Pages

In Next.js 15+, dynamic route `params` and `searchParams` in Server Components are asynchronous `Promise`s—so type and `await` them explicitly:

```tsx
// app/books/[slug]/page.tsx
interface BookPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ chapter?: string }>;
}

export default async function BookPage({ params, searchParams }: BookPageProps) {
  const { slug } = await params;
  const { chapter } = await searchParams;

  return (
    <main>
      <h1>Book: {slug}</h1>
      {chapter && <p>Chapter: {chapter}</p>}
    </main>
  );
}
```

| React / Next.js Concept | Correct Type | Why |
| :--- | :--- | :--- |
| `children` prop | `React.ReactNode` | Supports text, elements, fragments |
| Empty state `useState` | `useState<User \| null>(null)` | Prevents narrowing to `null` forever |
| DOM `useRef` | `useRef<HTMLInputElement>(null)` | `.current` is read-only & nullable |
| Input `onChange` | `React.ChangeEvent<HTMLInputElement>` | Gives typed `e.target.value` |
| Next.js 15+ `params` | `Promise<{ slug: string }>` | Matches async App Router props |

## Watch Out: `useRef<HTMLInputElement>(null)` vs Mutable Value Refs

Passing `null` as the initial value to `useRef<HTMLInputElement>(null)` creates a read-only DOM ref (`RefObject`) where `.current` is managed by React. If you want a mutable timer ID (`number | null`), write `useRef<number | null>(null)` so TypeScript allows assigning `timerRef.current = 123`!

## Key Takeaways

- Type React components with plain `Props` interfaces and `ReactNode` for `children` instead of `React.FC`.
- Provide explicit generics to `useState<T | null>(null)` and `useRef<number | null>(null)` whenever the initial value does not capture the full union type.
- In Next.js 15+ App Router pages and metadata helpers, type dynamic `params` and `searchParams` as `Promise<...>` and `await` them.

## Related Chapters

- [19. Typing the DOM & Events](/book/typescript/19-typing-dom-events)
- [16. Async TypeScript & Typed Fetch](/book/typescript/16-async-typed-fetch)
- [03. Props & Component Composition (React)](/book/react/03-props-composition)
- [05. Events & Synthetic Handlers (React)](/book/react/05-events-handlers)

## Practice

1. Build a `Button` component extending `React.ComponentPropsWithoutRef<"button">` with an added `variant?: "primary" | "ghost"` prop.
2. Create a stateful `<TagList>` component using `useState<string[]>([])` and a controlled input with `ChangeEvent<HTMLInputElement>`.
3. Type a Next.js App Router `generateMetadata({ params }: { params: Promise<{ id: string }> })` function and `await params` safely.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```tsx
import type { ComponentPropsWithoutRef } from "react";

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: "primary" | "ghost";
}

export function Button({ variant = "primary", className = "", ...rest }: ButtonProps) {
  return <button className={`btn-${variant} ${className}`} {...rest} />;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```tsx
import { useState, type ChangeEvent, type FormEvent } from "react";

export function TagList() {
  const [tags, setTags] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function onInput(e: ChangeEvent<HTMLInputElement>) {
    setDraft(e.target.value);
  }

  function onAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft.trim()) return;
    setTags((prev) => [...prev, draft.trim()]);
    setDraft("");
  }

  return (
    <form onSubmit={onAdd}>
      <input value={draft} onChange={onInput} />
      <ul>{tags.map((t) => <li key={t}>{t}</li>)}</ul>
    </form>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: `Item ${id}` };
}
```

</details>
