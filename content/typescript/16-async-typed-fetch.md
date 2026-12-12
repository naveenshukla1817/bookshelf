---
title: "16. Async TypeScript & Typed Fetch"
order: 16
readTime: "5 min"
level: "Intermediate"
---

# Async TypeScript & Typed Fetch

If `await response.json()` returns `Promise<any>` in TypeScript, why does casting it `as Book` create a ticking runtime time bomb—and how do you validate API data safely?

## The Mental Model: Don't Trust Unchecked Cargo at the Border

Every `async` function automatically wraps its return value in `Promise<T>`. Inside your app, TypeScript guarantees `Book` has a `.title: string`. At the **network border** (`fetch`), however, the server could return a `500` HTML error page or rename a field. Treat raw JSON as **`unknown`**, then validate it at runtime before letting it inside.

## Typing `Promise<T>` & `fetch` Safely

Always type `async` functions explicitly (`Promise<Book>`) so return-type mistakes are caught inside the function body:

```typescript
interface Book {
  id: string;
  title: string;
  pages: number;
}

// Runtime type guard: verifies the JSON shape before trusting it
function isBook(value: unknown): value is Book {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value && typeof value.id === "string" &&
    "title" in value && typeof value.title === "string" &&
    "pages" in value && typeof value.pages === "number"
  );
}

async function fetchBook(id: string): Promise<Book> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: failed to fetch book`);
  }

  const raw: unknown = await res.json(); // Explicitly assign to unknown, NOT any!
  if (!isBook(raw)) {
    throw new Error("Invalid book payload received from API");
  }
  return raw; // Safely narrowed to Book!
}
```

## Scaling Validation with Schema Libraries (like Zod)

Writing manual `isBook` guards works great for small models, but for nested arrays and optional fields, schema libraries like **Zod** validate at runtime *and* infer the TypeScript type from a single source of truth:

```typescript
// Concept with Zod (npm install zod)
import { z } from "zod";

const BookSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  pages: z.number().int().positive(),
});

type ValidatedBook = z.infer<typeof BookSchema>;

async function loadBook(url: string): Promise<ValidatedBook> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return BookSchema.parse(await res.json()); // Throws descriptive error if invalid!
}
```

| Approach | Compile-Time Safety | Runtime Safety | Best For |
| :--- | :---: | :---: | :--- |
| `await res.json() as Book` | Fake | **None** | Never use in production |
| `unknown` + `isBook()` guard | Yes | **Yes** | Zero-dependency apps |
| Zod / Valibot schema | **Yes** | **Yes** | Production APIs & forms |

```diagram
{
  "type": "flow",
  "title": "Async Promise<T> Unwrapping Flow",
  "caption": "Safe typed fetch checks res.ok, treats parsed JSON as unknown, and validates the payload before returning Promise<Book>.",
  "nodes": [
    { "id": "fetch", "label": "fetch(url)", "sub": "Promise<Response>", "tone": "default" },
    { "id": "ok", "label": "Check res.ok", "sub": "Reject 404 / 500", "tone": "amber" },
    { "id": "json", "label": "await res.json()", "sub": "Assign as unknown", "tone": "accent" },
    { "id": "guard", "label": "Runtime Guard", "sub": "isBook(raw) / Zod", "tone": "rose" },
    { "id": "out", "label": "Validated Book", "sub": "Promise<Book>", "tone": "emerald" }
  ],
  "edges": ["await", "parse", "validate", "returns"]
}
```

## Watch Out: `fetch()` Does Not Reject on HTTP 404 or 500

`fetch()` only rejects on network failures (offline/DNS). A `404 Not Found` or `500 Internal Server Error` resolves normally with `res.ok === false`—meaning `await res.json()` may crash trying to parse an HTML error page unless you check `if (!res.ok)` first!

## Key Takeaways

- Always annotate `async` functions with explicit `Promise<T>` return types and treat `await res.json()` as `unknown`, never `as T`.
- Check `if (!res.ok)` before parsing JSON because `fetch()` resolves on HTTP `404` and `500` responses.
- Validate untrusted API payloads at runtime using type predicates (`val is T`) or schema libraries like Zod.

## Related Chapters

- [06. Type Narrowing & Discriminated Unions](/book/typescript/06-narrowing-type-guards)
- [22. Capstone: Type-Safe Book & Task Client](/book/typescript/22-capstone-typed-api-client)
- [07. Async/Await & Fetch (JavaScript)](/book/javascript/07-async-await-fetch)
- [05. Input Validation & Sanitization (REST APIs)](/book/rest-apis/05-validation-sanitization)

## Practice

1. Write an `async function fetchJson<T>(url: string, guard: (val: unknown) => val is T): Promise<T>` helper that checks `res.ok` and validates `unknown` JSON.
2. Implement `isUser(val: unknown): val is { id: number; email: string }` and test it with both valid and malformed objects.
3. Combine `Promise.all([fetchBook("1"), fetchBook("2")])` and inspect the inferred tuple type `[Book, Book]`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
async function fetchJson<T>(
  url: string,
  guard: (val: unknown) => val is T
): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const raw: unknown = await res.json();
  if (!guard(raw)) {
    throw new Error("Response failed runtime schema validation");
  }
  return raw;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
function isUser(val: unknown): val is { id: number; email: string } {
  return (
    typeof val === "object" &&
    val !== null &&
    "id" in val && typeof val.id === "number" &&
    "email" in val && typeof val.email === "string"
  );
}

console.log(isUser({ id: 1, email: "ada@dev.io" })); // true
console.log(isUser({ id: "1", email: null }));      // false
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
const pair = await Promise.all([fetchBook("1"), fetchBook("2")]);
// Inferred type of pair: [Book, Book]
```

`Promise.all` preserves tuple positions, unwrapping `Promise<Book>` in each slot into `[Book, Book]`.

</details>
