---
title: "22. Capstone: Type-Safe Book & Task Client"
order: 22
readTime: "12 min"
level: "Advanced"
---

# Capstone: Type-Safe Book & Task Client

How do strict `tsconfig.json`, generics, runtime type guards, `Result<T, E>`, and branded IDs fit together in a single, rock-solid TypeScript module you can actually test and ship?

## The Mental Model: End-to-End Type Safety From Border to Business Logic

Every concept in this book reinforces one pipeline: **strict compiler rules** catch internal bugs, **branded types** prevent ID mix-ups, **runtime type guards** sanitize untrusted JSON at the network edge, and **`Result<T, E>`** ensures callers handle every failure gracefully.

## Step 1: Models, Branded IDs & Runtime Guard

Create `src/client.ts` combining a branded `BookId`, a `Result<T, E>` union, and an `isBook` type predicate:

```typescript
// src/client.ts
declare const brand: unique symbol;
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };
export type BookId = Brand<string, "BookId">;
export const asBookId = (id: string): BookId => id as BookId;

export interface Book {
  readonly id: BookId;
  title: string;
  completed: boolean;
}

export type ApiError =
  | { kind: "http"; status: number }
  | { kind: "invalid_payload"; detail: string }
  | { kind: "network"; message: string };

export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export function isBook(raw: unknown): raw is Book {
  return (
    typeof raw === "object" &&
    raw !== null &&
    "id" in raw && typeof raw.id === "string" &&
    "title" in raw && typeof raw.title === "string" &&
    "completed" in raw && typeof raw.completed === "boolean"
  );
}
```

## Step 2: Generic `request<T>` Wrapper & Usage

Now build a reusable `request<T>` function that accepts any runtime guard `(data: unknown) => data is T` and never throws raw exceptions to callers:

```typescript
// Continued in src/client.ts
export async function request<T>(
  url: string,
  guard: (data: unknown) => data is T
): Promise<Result<T, ApiError>> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { ok: false, error: { kind: "http", status: res.status } };
    }
    const json: unknown = await res.json();
    if (!guard(json)) {
      return { ok: false, error: { kind: "invalid_payload", detail: "Schema mismatch" } };
    }
    return { ok: true, value: json };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Network error";
    return { ok: false, error: { kind: "network", message } };
  }
}

export function fetchBook(id: BookId) {
  return request(`/api/books/${encodeURIComponent(id)}`, isBook);
}
```

## Step 3: Unit Testing With Strict Assertions

Test both valid payloads and malformed API responses using Node's built-in test runner (`node --test`):

```typescript
// src/client.test.ts
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { asBookId, isBook, request } from "./client.js";

describe("Book client", () => {
  it("validates well-formed book JSON", () => {
    assert.equal(isBook({ id: asBookId("b1"), title: "TS", completed: false }), true);
    assert.equal(isBook({ id: "b1", title: 123 }), false);
  });

  it("returns invalid_payload Result when server sends bad JSON", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ wrong: true }), { status: 200 });

    const res = await request("/api/books/1", isBook);
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.error.kind, "invalid_payload");
  });
});
```

## Watch Out: Shipping Without `tsc --noEmit` in CI

Bundlers like Vite, esbuild, and Next.js strip TypeScript types **without checking them** for speed. Always run `npx tsc --noEmit` in your `package.json` `"typecheck"` script and CI pipeline so zero type errors ever reach production.

## Practice

1. Extend the capstone client with a `Task` interface, `TaskId` branded type, and `isTask` runtime guard, then fetch a `Task` using the exact same `request<T>` helper.
2. Add a `createBook(input: Omit<Book, "id">)` helper using `fetch` with `method: "POST"` and typed JSON headers.
3. Run `npx tsc --noEmit` with `"strict": true` and `"noUncheckedIndexedAccess": true`, then execute your tests with `npx tsx --test` (or compile + `node --test`).
